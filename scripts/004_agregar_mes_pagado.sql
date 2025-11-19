
ALTER TABLE clientes
ADD COLUMN IF NOT EXISTS mes_actual_pagado BOOLEAN DEFAULT FALSE;


ALTER TABLE clientes
ADD COLUMN IF NOT EXISTS mes_pago VARCHAR(7); 


COMMENT ON COLUMN clientes.mes_actual_pagado IS 'Indica si el cliente ha pagado el mes actual';
COMMENT ON COLUMN clientes.mes_pago IS 'Mes y año del último pago registrado (formato YYYY-MM)';
