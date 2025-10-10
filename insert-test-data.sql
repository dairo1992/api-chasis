-- Script para insertar datos de prueba

-- Insertar usuario de prueba
-- Password hash para "Eliette020522." usando bcrypt (generado con bcrypt.hash('Eliette020522.', 10))
-- Nota: Debes generar el hash real usando bcrypt
INSERT INTO users (uuid, email, password_hash, first_name, last_name, is_active)
VALUES (
  UUID(),
  'dairos.barrios.ramos@gmail.com',
  '$2b$10$YourHashHere', -- Reemplazar con el hash real
  'Dairos',
  'Barrios',
  TRUE
)
ON DUPLICATE KEY UPDATE email = email;

-- Obtener el ID del usuario
SET @user_id = (SELECT id FROM users WHERE email = 'dairos.barrios.ramos@gmail.com');

-- Insertar empresa
INSERT INTO companies (uuid, name, owner_user_id, is_active)
VALUES (
  '16207792-a3d1-11f0-b0f5-809133eaec10',
  'Empresa de Prueba',
  @user_id,
  TRUE
)
ON DUPLICATE KEY UPDATE uuid = uuid;

-- Obtener el ID de la empresa
SET @company_id = (SELECT id FROM companies WHERE uuid = '16207792-a3d1-11f0-b0f5-809133eaec10');

-- Asociar usuario con la empresa
INSERT INTO company_users (company_id, user_id, is_active)
VALUES (@company_id, @user_id, TRUE)
ON DUPLICATE KEY UPDATE is_active = TRUE;

-- Verificar los datos
SELECT 'Usuario insertado:' as info;
SELECT id, uuid, email, first_name, last_name FROM users WHERE email = 'dairos.barrios.ramos@gmail.com';

SELECT 'Empresa insertada:' as info;
SELECT id, uuid, name FROM companies WHERE uuid = '16207792-a3d1-11f0-b0f5-809133eaec10';

SELECT 'Relación usuario-empresa:' as info;
SELECT cu.id, cu.company_id, cu.user_id, cu.is_active
FROM company_users cu
WHERE cu.user_id = @user_id AND cu.company_id = @company_id;
