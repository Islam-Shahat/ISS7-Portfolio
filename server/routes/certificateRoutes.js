const express = require('express');
const router = express.Router();
const Certificate = require('../models/Certificate');
const File = require('../models/File');
const authMiddleware = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');
const { uploadToCloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');

const isMongoReady = () => mongoose.connection.readyState === 1;

const serverWorkPath = path.join(__dirname, '../data/work.json');
const candidateWorkPath1 = path.join(__dirname, '../../client/public/assets/data/work.json');
const candidateWorkPath2 = path.join(__dirname, '../../client/assets/data/work.json');
const workJsonPath = fs.existsSync(serverWorkPath) ? serverWorkPath : (fs.existsSync(candidateWorkPath1) ? candidateWorkPath1 : candidateWorkPath2);

const getWorkData = () => {
  if (fs.existsSync(workJsonPath)) {
    try {
      return JSON.parse(fs.readFileSync(workJsonPath, 'utf8'));
    } catch {
      return { experience: [], education: [], volunteering: [], certificates: [] };
    }
  }
  return { experience: [], education: [], volunteering: [], certificates: [] };
};

const saveWorkData = (data) => {
  const targetDirs = [
    path.join(__dirname, '../data'),
    path.join(__dirname, '../../client/public/assets/data')
  ];
  for (const dir of targetDirs) {
    try {
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, 'work.json'), JSON.stringify(data, null, 2), 'utf8');
    } catch (err) {
      console.warn('Failed to save work.json fallback:', err.message);
    }
  }
};

const syncCertificatesToJson = async () => {
  try {
    const workData = getWorkData();
    if (isMongoReady()) {
      const items = await Certificate.find().sort({ orderIndex: 1, createdAt: -1 }).lean();
      if (items && items.length > 0) {
        workData.certificates = items.map(c => ({
          ...c,
          _id: c._id?.toString() || c._id
        }));
      }
    }
    saveWorkData(workData);
  } catch (err) {
    console.warn('Failed to sync certificates to work.json:', err.message);
  }
};

const isImgUrl = (url) => {
  if (!url || typeof url !== 'string') return false;
  const clean = url.trim().toLowerCase().split('?')[0].split('#')[0];
  return clean.startsWith('data:image/') || clean.includes('/image/upload/') || clean.includes('/uploads/images/') || /\.(png|jpe?g|webp|gif|svg|avif|bmp|ico)$/i.test(clean);
};

const getFallbackCertificates = () => {
  const data = getWorkData();
  return (data.certificates || []).map((x, idx) => {
    const isImage = isImgUrl(x.image) || isImgUrl(x.pdfFile) || isImgUrl(x.fileUrl);
    const imageUrl = x.image || (isImage ? (x.pdfFile || x.fileUrl) : '');
    return {
      _id: x._id || `cert-${idx}`,
      title: x.title || x.name || 'Certificate',
      name: x.name || x.title || 'Certificate',
      subtitle: x.subtitle || x.issuer || 'Issuer',
      issuer: x.issuer || x.subtitle || 'Issuer',
      issuerLogo: x.issuerLogo || '',
      year: x.year || x.issueDate || '2026',
      issueDate: x.issueDate || x.year || '2026',
      duration: x.duration || 'Verified Credential',
      credentialId: x.credentialId || `CERT-${idx + 101}`,
      skills: x.skills || ['Software Engineering', 'Problem Solving'],
      description: x.description || '',
      image: imageUrl || '',
      pdfFile: x.pdfFile || (isImage ? imageUrl : '/assets/pdf/EslamCV.pdf'),
      originalPdfName: x.originalPdfName || '',
      link: x.link || '',
      orderIndex: x.orderIndex || idx + 1
    };
  });
};

// GET /api/certificates - Public
router.get('/', async (req, res) => {
  try {
    if (isMongoReady()) {
      const items = await Certificate.find().sort({ orderIndex: 1, createdAt: -1 });
      if (items.length > 0) {
        return res.json({ success: true, count: items.length, data: items });
      }
    }
    const fallback = getFallbackCertificates();
    res.json({ success: true, count: fallback.length, data: fallback });
  } catch (err) {
    const fallback = getFallbackCertificates();
    res.json({ success: true, count: fallback.length, data: fallback });
  }
});

const uploadFields = upload.fields([
  { name: 'image', maxCount: 1 },
  { name: 'pdf', maxCount: 1 }
]);

/**
 * Upload certificate image/PDF files to Cloudinary (with local fallback) and record metadata in File model.
 */
async function processCertificateFiles(reqFiles, data) {
  if (!reqFiles) return;

  if (reqFiles.image && reqFiles.image[0]) {
    const file = reqFiles.image[0];
    let finalUrl = `/uploads/images/${file.filename}`;
    let cloudinaryUrl = '';
    let cloudinaryPublicId = '';

    if (isCloudinaryConfigured() && file.path) {
      const cloudRes = await uploadToCloudinary(file.path, 'portfolio/certificates', 'image');
      if (cloudRes && cloudRes.secure_url) {
        cloudinaryUrl = cloudRes.secure_url;
        cloudinaryPublicId = cloudRes.public_id || '';
        finalUrl = cloudinaryUrl;
      }
    }

    data.image = finalUrl;
    if (isMongoReady()) {
      await File.create({
        originalName: file.originalname,
        storedName: file.filename,
        mimeType: file.mimetype,
        size: file.size,
        path: finalUrl,
        cloudinaryUrl,
        cloudinaryPublicId,
        category: 'image',
        relatedSection: 'Certificates'
      }).catch(() => {});
    }
  }

  if (reqFiles.pdf && reqFiles.pdf[0]) {
    const file = reqFiles.pdf[0];
    let finalUrl = `/uploads/certificates/${file.filename}`;
    let cloudinaryUrl = '';
    let cloudinaryPublicId = '';

    if (isCloudinaryConfigured() && file.path) {
      const cloudRes = await uploadToCloudinary(file.path, 'portfolio/certificates', 'auto');
      if (cloudRes && cloudRes.secure_url) {
        cloudinaryUrl = cloudRes.secure_url;
        cloudinaryPublicId = cloudRes.public_id || '';
        finalUrl = cloudinaryUrl;
      }
    }

    data.pdfFile = finalUrl;
    data.originalPdfName = file.originalname;
    if (isMongoReady()) {
      await File.create({
        originalName: file.originalname,
        storedName: file.filename,
        mimeType: file.mimetype,
        size: file.size,
        path: finalUrl,
        cloudinaryUrl,
        cloudinaryPublicId,
        category: 'certificate',
        relatedSection: 'Certificates'
      }).catch(() => {});
    }
  }
}

// Admin Routes - Create Certificate
const handleCreateCertificate = async (req, res) => {
  try {
    const data = { ...req.body };

    await processCertificateFiles(req.files, data);

    data.name = (data.name || data.title || '').trim();
    data.issuer = (data.issuer || data.organization || data.subtitle || 'Verified Institution').trim();
    data.issueDate = (data.issueDate || data.year || new Date().getFullYear().toString()).trim();
    if (data.credentialUrl && !data.link) data.link = data.credentialUrl;
    if (data.link && !data.credentialUrl) data.credentialUrl = data.link;

    if (!data.name) {
      return res.status(400).json({ success: false, message: 'Certificate title/name is required' });
    }

    if (data.pdfFile && isImgUrl(data.pdfFile) && !data.image) {
      data.image = data.pdfFile;
    } else if (data.image && !data.pdfFile) {
      data.pdfFile = data.image;
    }

    if (isMongoReady()) {
      const item = new Certificate(data);
      await item.save();
      await syncCertificatesToJson();
      return res.json({ success: true, message: 'Certificate added successfully', data: item });
    }

    const workData = getWorkData();
    if (!workData.certificates) workData.certificates = [];
    const newEntry = {
      _id: `cert-${Date.now()}`,
      title: data.name || data.title,
      name: data.name || data.title,
      subtitle: data.issuer || data.subtitle,
      issuer: data.issuer || data.subtitle,
      issuerLogo: data.issuerLogo || '',
      year: data.issueDate || data.year || '2026',
      issueDate: data.issueDate || data.year || '2026',
      duration: data.duration || 'Verified Credential',
      credentialId: data.credentialId || `CERT-${Date.now().toString().slice(-6)}`,
      skills: Array.isArray(data.skills) ? data.skills : (typeof data.skills === 'string' ? data.skills.split(',').map(s=>s.trim()) : []),
      description: data.description || '',
      image: data.image || '',
      pdfFile: data.pdfFile || (data.image ? data.image : '/assets/pdf/EslamCV.pdf'),
      originalPdfName: data.originalPdfName || '',
      link: data.link || '',
      orderIndex: data.orderIndex ? parseInt(data.orderIndex) : workData.certificates.length + 1
    };
    workData.certificates.unshift(newEntry);
    saveWorkData(workData);
    return res.json({ success: true, message: 'Certificate added successfully', data: newEntry });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

router.post('/', authMiddleware, uploadFields, handleCreateCertificate);
router.post('/admin/certificates', authMiddleware, uploadFields, handleCreateCertificate);

// Admin Routes - Update Certificate
const handleUpdateCertificate = async (req, res) => {
  try {
    const data = { ...req.body };
    const id = req.params.id;

    await processCertificateFiles(req.files, data);

    if (data.pdfFile && isImgUrl(data.pdfFile) && !data.image) {
      data.image = data.pdfFile;
    } else if (data.image && !data.pdfFile) {
      data.pdfFile = data.image;
    }

    if (isMongoReady()) {
      const item = await Certificate.findByIdAndUpdate(id, data, { new: true });
      if (item) {
        await syncCertificatesToJson();
        return res.json({ success: true, message: 'Certificate updated successfully', data: item });
      }
    }

    const workData = getWorkData();
    if (workData.certificates) {
      const index = workData.certificates.findIndex((x, idx) => (x._id === id || `cert-${idx}` === id));
      if (index !== -1) {
        workData.certificates[index] = {
          ...workData.certificates[index],
          title: data.name || data.title || workData.certificates[index].title,
          name: data.name || data.title || workData.certificates[index].name,
          subtitle: data.issuer || data.subtitle || workData.certificates[index].subtitle,
          issuer: data.issuer || data.subtitle || workData.certificates[index].issuer,
          issuerLogo: data.issuerLogo !== undefined ? data.issuerLogo : workData.certificates[index].issuerLogo,
          year: data.issueDate || data.year || workData.certificates[index].year,
          issueDate: data.issueDate || data.year || workData.certificates[index].issueDate,
          duration: data.duration !== undefined ? data.duration : workData.certificates[index].duration,
          credentialId: data.credentialId !== undefined ? data.credentialId : workData.certificates[index].credentialId,
          skills: data.skills !== undefined ? (Array.isArray(data.skills) ? data.skills : (typeof data.skills === 'string' ? data.skills.split(',').map(s=>s.trim()) : workData.certificates[index].skills)) : workData.certificates[index].skills,
          image: data.image !== undefined ? data.image : workData.certificates[index].image,
          pdfFile: data.pdfFile || workData.certificates[index].pdfFile,
          originalPdfName: data.originalPdfName !== undefined ? data.originalPdfName : workData.certificates[index].originalPdfName,
          link: data.link !== undefined ? data.link : workData.certificates[index].link,
          orderIndex: data.orderIndex !== undefined ? parseInt(data.orderIndex) : workData.certificates[index].orderIndex,
          description: data.description !== undefined ? data.description : workData.certificates[index].description
        };
        workData.certificates.sort((a, b) => (a.orderIndex || 99) - (b.orderIndex || 99));
        saveWorkData(workData);
        return res.json({ success: true, message: 'Certificate updated successfully', data: workData.certificates[index] });
      }
    }

    res.json({ success: true, message: 'Certificate updated successfully', data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

router.put('/:id', authMiddleware, uploadFields, handleUpdateCertificate);
router.put('/admin/certificates/:id', authMiddleware, uploadFields, handleUpdateCertificate);

// Admin Routes - Delete Certificate
const handleDeleteCertificate = async (req, res) => {
  try {
    const id = req.params.id;
    if (isMongoReady() && mongoose.Types.ObjectId.isValid(id)) {
      const item = await Certificate.findByIdAndDelete(id);
      if (item) {
        await syncCertificatesToJson();
        return res.json({ success: true, message: 'Certificate deleted successfully' });
      }
    }

    const workData = getWorkData();
    if (workData.certificates) {
      workData.certificates = workData.certificates.filter((x, idx) => x._id !== id && `cert-${idx}` !== id);
      saveWorkData(workData);
    }

    res.json({ success: true, message: 'Certificate deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

router.delete('/:id', authMiddleware, handleDeleteCertificate);
router.delete('/admin/certificates/:id', authMiddleware, handleDeleteCertificate);

module.exports = router;
