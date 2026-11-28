const app = require('./app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log('====================================================');
  console.log(`  MEDITURNOS API REST - Servidor Activo`);
  console.log(`  URL Base API : http://localhost:${PORT}/api`);
  console.log(`  Health Check : http://localhost:${PORT}/api/health`);
  console.log(`  Frontend Web : http://localhost:${PORT}`);
  console.log('====================================================');
});
