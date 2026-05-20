const bcrypt = require('bcrypt');

(async () => {
  const newPassword = 'Admin123';
  const hash = await bcrypt.hash(newPassword, 10);
  console.log('HASH:', hash);
})();
