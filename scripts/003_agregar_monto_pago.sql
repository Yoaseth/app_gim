
ALTER TABLE clientes ADD COLUMN IF NOT EXISTS monto_pago DECIMAL(10, 2) DEFAULT 0;

-- Actualizar montos según el plan (valores de ejemplo, ajustar según necesidad)
UPDATE clientes SET monto_pago = 36000 WHERE plan_membresia = 'Libre';
UPDATE clientes SET monto_pago = 32000 WHERE plan_membresia = '4 dias';
UPDATE clientes SET monto_pago = 30000 WHERE plan_membresia = '3 dias';
UPDATE clientes SET monto_pago = 28000 WHERE plan_membresia = '2 dias';


CREATE TABLE IF NOT EXISTS pagos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cliente_id UUID REFERENCES clientes(id) ON DELETE CASCADE,
  monto DECIMAL(10, 2) NOT NULL,
  fecha_pago TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  plan_membresia TEXT NOT NULL,
  notas TEXT
);


ALTER TABLE pagos ENABLE ROW LEVEL SECURITY;


CREATE POLICY "Permitir todas las operaciones en pagos" ON pagos
  FOR ALL USING (true) WITH CHECK (true);
