const blockReadOnly = async (req, res) => {
    const role = String(req.user?.role || '');

    if (role.includes('engineer')) {
        return res.code(403).send({
            success: false,
            message: 'Forbidden: you have read-only access'
        });
    }
};

module.exports = blockReadOnly;
