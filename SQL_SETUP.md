# Configuração do Banco de Dados (Supabase)

Para que o aplicativo funcione corretamente, você precisa criar as seguintes tabelas no seu projeto Supabase. Vá para o **SQL Editor** no painel do Supabase e execute o seguinte comando:

```sql
-- Criar tabela de transações
CREATE TABLE transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  description TEXT NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  type TEXT CHECK (type IN ('income', 'expense')) NOT NULL,
  category TEXT NOT NULL,
  date DATE DEFAULT CURRENT_DATE NOT NULL
);

-- Criar tabela de orçamentos
CREATE TABLE budgets (
  category TEXT PRIMARY KEY,
  "limit" DECIMAL(12,2) NOT NULL,
  spent DECIMAL(12,2) DEFAULT 0 NOT NULL
);

-- Criar tabela de metas
CREATE TABLE goals (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  targetAmount DECIMAL(12,2) NOT NULL,
  currentAmount DECIMAL(12,2) DEFAULT 0 NOT NULL,
  deadline DATE
);

-- Habilitar acesso público (apenas para este exemplo - em produção use RLS)
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public Access" ON transactions FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public Access" ON budgets FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE goals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public Access" ON goals FOR ALL USING (true) WITH CHECK (true);
```

### Variáveis de Ambiente
Certifique-se de adicionar as seguintes chaves no menu **Settings > Secrets** do AI Studio:
- `VITE_SUPABASE_URL`: A URL do seu projeto Supabase.
- `VITE_SUPABASE_ANON_KEY`: A chave anônima (anon key) do seu projeto Supabase.
