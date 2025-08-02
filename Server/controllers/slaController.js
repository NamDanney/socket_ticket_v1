const SlaPolicy = require('../models/slaModel');

exports.getAllPolicies = async (req, res) => {
  try {
    const policies = await SlaPolicy.getAll();
    res.json(policies);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

exports.createPolicy = async (req, res) => {
  try {
    const newPolicyId = await SlaPolicy.create(req.body);
    res.status(201).json({ message: 'Tạo chính sách SLA thành công.', id: newPolicyId });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

exports.updatePolicy = async (req, res) => {
  try {
    const affectedRows = await SlaPolicy.update(req.params.id, req.body);
    if (affectedRows === 0) {
      return res.status(404).json({ message: 'Không tìm thấy chính sách SLA.' });
    }
    res.json({ message: 'Cập nhật chính sách SLA thành công.' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

exports.deletePolicy = async (req, res) => {
  try {
    const affectedRows = await SlaPolicy.delete(req.params.id);
    if (affectedRows === 0) {
      return res.status(404).json({ message: 'Không tìm thấy chính sách SLA.' });
    }
    res.json({ message: 'Xóa chính sách SLA thành công.' });
  } catch (error) {
    if (error.message.includes('đang được sử dụng')) {
        return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};