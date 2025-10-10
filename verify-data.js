// Script para verificar y actualizar datos en la base de datos
const mysql = require('mysql2/promise');

async function main() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'your_database_name'
  });

  try {
    const [tables] = await connection.execute('SHOW TABLES;');
    console.log('\n=== TABLAS DE LA BASE DE DATOS ===');
    console.log(tables.map(t => Object.values(t)[0]));

    // Verificar usuario
    const [users] = await connection.execute(
      'SELECT id, uuid, email, first_name, last_name FROM users WHERE email = ?',
      ['dairos.barrios.ramos@gmail.com']
    );

    console.log('\n=== USUARIO ===');
    console.log(users);

    if (users.length === 0) {
      console.log('Usuario no encontrado');
      return;
    }

    const userId = users[0].id;

    // Verificar empresas del usuario
    const [companies] = await connection.execute(
      `SELECT c.id, c.uuid, c.name, c.owner_user_id
       FROM companies c
       JOIN company_users cu ON c.id = cu.company_id
       WHERE cu.user_id = ?`,
      [userId]
    );

    console.log('\n=== EMPRESAS DEL USUARIO ===');
    console.log(companies);

    // Verificar si existe la empresa con el UUID específico
    const [targetCompany] = await connection.execute(
      'SELECT id, uuid, name FROM companies WHERE uuid = ?',
      ['16207792-a3d1-11f0-b0f5-809133eaec10']
    );

    console.log('\n=== EMPRESA OBJETIVO (16207792-a3d1-11f0-b0f5-809133eaec10) ===');
    if (targetCompany.length > 0) {
      console.log(targetCompany);

      // Verificar relación
      const [relation] = await connection.execute(
        'SELECT * FROM company_users WHERE company_id = ? AND user_id = ?',
        [targetCompany[0].id, userId]
      );

      console.log('\n=== RELACIÓN USUARIO-EMPRESA ===');
      console.log(relation);
    } else {
      console.log('Empresa no encontrada');

      // Opción: Actualizar el UUID de la primera empresa del usuario
      if (companies.length > 0) {
        console.log('\n=== ACTUALIZANDO UUID DE LA EMPRESA ===');
        await connection.execute(
          'UPDATE companies SET uuid = ? WHERE id = ?',
          ['16207792-a3d1-11f0-b0f5-809133eaec10', companies[0].id]
        );
        console.log('UUID actualizado correctamente');
      }
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await connection.end();
  }
}

main();
