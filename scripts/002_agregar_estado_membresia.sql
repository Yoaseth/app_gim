ALTER TABLE clientes
ADD COLUMN IF NOT EXISTS ultimo_pago DATE,
ADD COLUMN IF NOT EXISTS proximo_pago DATE;


UPDATE clientes
SET 
  ultimo_pago = CURRENT_DATE,
  proximo_pago = CURRENT_DATE + INTERVAL '1 month'
WHERE ultimo_pago IS NULL;

