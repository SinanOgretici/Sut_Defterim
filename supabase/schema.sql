-- ============================================
-- SÜT DEFTERİM - SUPABASE VERİTABANI ŞEMASI
-- ============================================

-- 1. KOOPERATİFLER
CREATE TABLE cooperatives (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  city TEXT,
  district TEXT,
  phone TEXT,
  tax_no TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Kooperatif oluşturulurken otomatik 6 haneli kod üretir
CREATE OR REPLACE FUNCTION generate_cooperative_code()
RETURNS TRIGGER AS $$
DECLARE
  new_code TEXT;
BEGIN
  IF NEW.code IS NULL OR NEW.code = '' THEN
    LOOP
      new_code := LPAD(FLOOR(RANDOM() * 1000000)::TEXT, 6, '0');
      EXIT WHEN NOT EXISTS (SELECT 1 FROM cooperatives WHERE code = new_code);
    END LOOP;
    NEW.code := new_code;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_cooperative_code
  BEFORE INSERT ON cooperatives
  FOR EACH ROW EXECUTE FUNCTION generate_cooperative_code();

-- 2. KULLANICI PROFİLLERİ
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  cooperative_id UUID NOT NULL REFERENCES cooperatives(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT,
  role TEXT NOT NULL CHECK (role IN ('member', 'collector', 'admin')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_profiles_cooperative ON profiles(cooperative_id);
CREATE INDEX idx_profiles_role ON profiles(cooperative_id, role);

-- 3. ÜYE DETAYLARI
CREATE TABLE members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
  cooperative_id UUID NOT NULL REFERENCES cooperatives(id) ON DELETE CASCADE,
  member_no TEXT NOT NULL,
  iban TEXT,
  address TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(cooperative_id, member_no)
);

CREATE INDEX idx_members_cooperative ON members(cooperative_id);

-- 4. TOPLAYICI DETAYLARI
CREATE TABLE collectors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
  cooperative_id UUID NOT NULL REFERENCES cooperatives(id) ON DELETE CASCADE,
  vehicle_plate TEXT,
  route_name TEXT,
  is_on_duty BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_collectors_cooperative ON collectors(cooperative_id);

-- 5. SÜT FİYATI GEÇMİŞİ
CREATE TABLE milk_prices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cooperative_id UUID NOT NULL REFERENCES cooperatives(id) ON DELETE CASCADE,
  price_per_kg NUMERIC(10, 4) NOT NULL,
  effective_from DATE NOT NULL,
  effective_to DATE,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(cooperative_id, effective_from)
);

CREATE INDEX idx_milk_prices_lookup ON milk_prices(cooperative_id, effective_from);

-- 6. GÜNLÜK SÜT KAYITLARI
CREATE TABLE milk_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cooperative_id UUID NOT NULL REFERENCES cooperatives(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  collector_id UUID REFERENCES collectors(id),
  entry_date DATE NOT NULL,
  quantity_kg NUMERIC(10, 3) NOT NULL CHECK (quantity_kg >= 0),
  unit_price NUMERIC(10, 4) NOT NULL,
  total_amount NUMERIC(12, 2) GENERATED ALWAYS AS (quantity_kg * unit_price) STORED,
  entry_type TEXT NOT NULL DEFAULT 'morning' CHECK (entry_type IN ('morning', 'evening')),
  notes TEXT,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(member_id, entry_date, entry_type)
);

CREATE INDEX idx_milk_entries_cooperative ON milk_entries(cooperative_id);
CREATE INDEX idx_milk_entries_member ON milk_entries(member_id, entry_date);
CREATE INDEX idx_milk_entries_date ON milk_entries(cooperative_id, entry_date);
CREATE INDEX idx_milk_entries_collector ON milk_entries(collector_id, entry_date);

-- 7. KESİNTİ TİPLERİ
CREATE TABLE deduction_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cooperative_id UUID NOT NULL REFERENCES cooperatives(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  calculation_type TEXT NOT NULL CHECK (calculation_type IN ('fixed', 'percentage')),
  default_value NUMERIC(10, 4) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_deduction_types_cooperative ON deduction_types(cooperative_id);

-- 8. ÖDEME DÖNEMLERİ
CREATE TABLE payment_periods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cooperative_id UUID NOT NULL REFERENCES cooperatives(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  period_type TEXT NOT NULL CHECK (period_type IN ('biweekly', 'monthly')),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'calculating', 'closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(cooperative_id, start_date, end_date),
  CHECK (end_date > start_date)
);

CREATE INDEX idx_payment_periods_cooperative ON payment_periods(cooperative_id, start_date);

-- 9. ÜYE ÖDEME ÖZETLERİ
CREATE TABLE member_payment_summaries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cooperative_id UUID NOT NULL REFERENCES cooperatives(id) ON DELETE CASCADE,
  payment_period_id UUID NOT NULL REFERENCES payment_periods(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  total_entries INT NOT NULL DEFAULT 0,
  total_milk_kg NUMERIC(12, 3) NOT NULL DEFAULT 0,
  gross_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  total_deductions NUMERIC(12, 2) NOT NULL DEFAULT 0,
  net_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  calculated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(payment_period_id, member_id)
);

CREATE INDEX idx_payment_summaries_member ON member_payment_summaries(member_id);
CREATE INDEX idx_payment_summaries_period ON member_payment_summaries(payment_period_id);

-- 10. ÜYE ÖDEME KESİNTİ DETAYLARI
CREATE TABLE member_payment_deductions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  summary_id UUID NOT NULL REFERENCES member_payment_summaries(id) ON DELETE CASCADE,
  deduction_type_id UUID NOT NULL REFERENCES deduction_types(id),
  calculation_type TEXT NOT NULL,
  rate_or_amount NUMERIC(10, 4) NOT NULL,
  calculated_amount NUMERIC(12, 2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_payment_deductions_summary ON member_payment_deductions(summary_id);

-- 11. TOPLAYICI KONUM KAYITLARI
CREATE TABLE collector_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cooperative_id UUID NOT NULL REFERENCES cooperatives(id) ON DELETE CASCADE,
  collector_id UUID NOT NULL REFERENCES collectors(id) ON DELETE CASCADE,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  heading DOUBLE PRECISION,
  speed DOUBLE PRECISION,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_collector_locations_latest ON collector_locations(collector_id, recorded_at DESC);
CREATE INDEX idx_collector_locations_cooperative ON collector_locations(cooperative_id, recorded_at DESC);

-- ============================================
-- VIEW'LAR
-- ============================================

CREATE VIEW v_collector_last_location AS
SELECT DISTINCT ON (cl.collector_id)
  cl.id,
  cl.cooperative_id,
  cl.collector_id,
  co.profile_id,
  p.full_name AS collector_name,
  co.vehicle_plate,
  cl.latitude,
  cl.longitude,
  cl.heading,
  cl.speed,
  cl.recorded_at
FROM collector_locations cl
JOIN collectors co ON co.id = cl.collector_id
JOIN profiles p ON p.id = co.profile_id
ORDER BY cl.collector_id, cl.recorded_at DESC;

CREATE VIEW v_member_daily_summary AS
SELECT
  member_id,
  cooperative_id,
  entry_date,
  SUM(quantity_kg) AS daily_kg,
  SUM(total_amount) AS daily_amount,
  COUNT(*) AS entry_count
FROM milk_entries
GROUP BY member_id, cooperative_id, entry_date;

-- ============================================
-- FONKSİYONLAR
-- ============================================

CREATE OR REPLACE FUNCTION get_my_cooperative_id()
RETURNS UUID AS $$
  SELECT cooperative_id FROM profiles WHERE id = auth.uid()
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION get_my_role()
RETURNS TEXT AS $$
  SELECT role FROM profiles WHERE id = auth.uid()
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION change_user_role(target_user_id UUID, new_role TEXT)
RETURNS VOID AS $$
DECLARE
  caller_role TEXT;
  caller_coop UUID;
  target_coop UUID;
BEGIN
  SELECT role, cooperative_id INTO caller_role, caller_coop
    FROM profiles WHERE id = auth.uid();

  SELECT cooperative_id INTO target_coop
    FROM profiles WHERE id = target_user_id;

  IF caller_role != 'admin' THEN
    RAISE EXCEPTION 'Yetkiniz yok';
  END IF;

  IF caller_coop != target_coop THEN
    RAISE EXCEPTION 'Farkli kooperatif uyesinin rolunu degistiremezsiniz';
  END IF;

  IF new_role NOT IN ('member', 'collector', 'admin') THEN
    RAISE EXCEPTION 'Gecersiz rol';
  END IF;

  UPDATE profiles SET role = new_role WHERE id = target_user_id;

  IF new_role = 'collector' THEN
    INSERT INTO collectors (profile_id, cooperative_id)
    VALUES (target_user_id, target_coop)
    ON CONFLICT (profile_id) DO NOTHING;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- TRIGGERS
-- ============================================

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
  v_coop_id UUID;
  v_coop_code TEXT;
  v_next_no INT;
  v_member_no TEXT;
BEGIN
  v_coop_id := (NEW.raw_user_meta_data->>'cooperative_id')::UUID;

  SELECT code INTO v_coop_code FROM cooperatives WHERE id = v_coop_id;

  INSERT INTO profiles (id, cooperative_id, full_name, phone, role)
  VALUES (
    NEW.id,
    v_coop_id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'Isimsiz'),
    COALESCE(NEW.raw_user_meta_data->>'phone', NULL),
    'member'
  );

  SELECT COALESCE(MAX(
    NULLIF(SPLIT_PART(member_no, '-', 2), '')::INT
  ), 0) + 1
  INTO v_next_no
  FROM members
  WHERE cooperative_id = v_coop_id;

  v_member_no := v_coop_code || '-' || LPAD(v_next_no::TEXT, 3, '0');

  INSERT INTO members (profile_id, cooperative_id, member_no)
  VALUES (NEW.id, v_coop_id, v_member_no);

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER set_milk_entries_updated_at
  BEFORE UPDATE ON milk_entries
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

ALTER TABLE cooperatives ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE members ENABLE ROW LEVEL SECURITY;
ALTER TABLE collectors ENABLE ROW LEVEL SECURITY;
ALTER TABLE milk_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE milk_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE deduction_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_periods ENABLE ROW LEVEL SECURITY;
ALTER TABLE member_payment_summaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE member_payment_deductions ENABLE ROW LEVEL SECURITY;
ALTER TABLE collector_locations ENABLE ROW LEVEL SECURITY;

-- Cooperatives
CREATE POLICY "Kendi kooperatifini gor" ON cooperatives FOR SELECT
  USING (id = get_my_cooperative_id());

-- Profiles
CREATE POLICY "Kendi kooperatif profillerini gor" ON profiles FOR SELECT
  USING (cooperative_id = get_my_cooperative_id());

CREATE POLICY "Kendi profilini guncelle rol haric" ON profiles FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (role = (SELECT role FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Admin profil yonetir" ON profiles FOR UPDATE
  USING (cooperative_id = get_my_cooperative_id() AND get_my_role() = 'admin');

-- Members
CREATE POLICY "Uye kendi kaydini gorur toplayici ve admin hepsini gorur" ON members FOR SELECT
  USING (
    cooperative_id = get_my_cooperative_id()
    AND (profile_id = auth.uid() OR get_my_role() IN ('collector', 'admin'))
  );

CREATE POLICY "Admin uye yonetir" ON members FOR ALL
  USING (cooperative_id = get_my_cooperative_id() AND get_my_role() = 'admin');

-- Collectors
CREATE POLICY "Kooperatif toplayicilari gor" ON collectors FOR SELECT
  USING (cooperative_id = get_my_cooperative_id());

CREATE POLICY "Admin toplayici yonetir" ON collectors FOR ALL
  USING (cooperative_id = get_my_cooperative_id() AND get_my_role() = 'admin');

-- Milk Prices
CREATE POLICY "Kendi kooperatif fiyatlarini gor" ON milk_prices FOR SELECT
  USING (cooperative_id = get_my_cooperative_id());

CREATE POLICY "Admin fiyat yonetir" ON milk_prices FOR ALL
  USING (cooperative_id = get_my_cooperative_id() AND get_my_role() = 'admin');

-- Milk Entries
CREATE POLICY "Uye kendi sut kayitlarini gorur" ON milk_entries FOR SELECT
  USING (
    cooperative_id = get_my_cooperative_id()
    AND (
      member_id IN (SELECT id FROM members WHERE profile_id = auth.uid())
      OR get_my_role() IN ('collector', 'admin')
    )
  );

CREATE POLICY "Toplayici sut kaydi ekler" ON milk_entries FOR INSERT
  WITH CHECK (
    cooperative_id = get_my_cooperative_id()
    AND get_my_role() IN ('collector', 'admin')
  );

CREATE POLICY "Admin sut kaydi duzenler" ON milk_entries FOR UPDATE
  USING (cooperative_id = get_my_cooperative_id() AND get_my_role() = 'admin');

CREATE POLICY "Toplayici bugunun kayitlarini duzenler" ON milk_entries FOR UPDATE
  USING (
    cooperative_id = get_my_cooperative_id()
    AND get_my_role() = 'collector'
    AND created_by = auth.uid()
    AND entry_date = CURRENT_DATE
  );

CREATE POLICY "Admin sut kaydi siler" ON milk_entries FOR DELETE
  USING (cooperative_id = get_my_cooperative_id() AND get_my_role() = 'admin');

CREATE POLICY "Toplayici bugunun kayitlarini siler" ON milk_entries FOR DELETE
  USING (
    cooperative_id = get_my_cooperative_id()
    AND get_my_role() = 'collector'
    AND created_by = auth.uid()
    AND entry_date = CURRENT_DATE
  );

-- Deduction Types
CREATE POLICY "Kendi kooperatif kesintilerini gor" ON deduction_types FOR SELECT
  USING (cooperative_id = get_my_cooperative_id());

CREATE POLICY "Admin kesinti yonetir" ON deduction_types FOR ALL
  USING (cooperative_id = get_my_cooperative_id() AND get_my_role() = 'admin');

-- Payment Periods
CREATE POLICY "Kendi kooperatif donemlerini gor" ON payment_periods FOR SELECT
  USING (cooperative_id = get_my_cooperative_id());

CREATE POLICY "Admin donem yonetir" ON payment_periods FOR ALL
  USING (cooperative_id = get_my_cooperative_id() AND get_my_role() = 'admin');

-- Member Payment Summaries
CREATE POLICY "Uye kendi odeme ozetini gorur" ON member_payment_summaries FOR SELECT
  USING (
    cooperative_id = get_my_cooperative_id()
    AND (
      member_id IN (SELECT id FROM members WHERE profile_id = auth.uid())
      OR get_my_role() = 'admin'
    )
  );

CREATE POLICY "Admin odeme ozeti yonetir" ON member_payment_summaries FOR ALL
  USING (cooperative_id = get_my_cooperative_id() AND get_my_role() = 'admin');

-- Member Payment Deductions
CREATE POLICY "Kendi kesinti detaylarini gor" ON member_payment_deductions FOR SELECT
  USING (
    summary_id IN (
      SELECT id FROM member_payment_summaries
      WHERE cooperative_id = get_my_cooperative_id()
      AND (
        member_id IN (SELECT id FROM members WHERE profile_id = auth.uid())
        OR get_my_role() = 'admin'
      )
    )
  );

CREATE POLICY "Admin kesinti detayi yonetir" ON member_payment_deductions FOR ALL
  USING (
    summary_id IN (
      SELECT id FROM member_payment_summaries
      WHERE cooperative_id = get_my_cooperative_id()
      AND get_my_role() = 'admin'
    )
  );

-- Collector Locations
CREATE POLICY "Kooperatif uyeleri toplayici konumunu gorur" ON collector_locations FOR SELECT
  USING (cooperative_id = get_my_cooperative_id());

CREATE POLICY "Toplayici kendi konumunu gonderir" ON collector_locations FOR INSERT
  WITH CHECK (
    cooperative_id = get_my_cooperative_id()
    AND collector_id IN (SELECT id FROM collectors WHERE profile_id = auth.uid())
    AND get_my_role() = 'collector'
  );
