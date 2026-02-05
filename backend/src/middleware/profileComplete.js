module.exports = (req, res, next) => {
  if (req.user.profileIncomplete) {
    return res.status(403).json({
      message: "Lengkapi profil terlebih dahulu",
    });
  }
  next();
};
