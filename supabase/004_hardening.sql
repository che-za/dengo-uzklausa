-- =====================================================================
-- Dengo Užklausa · 004 · закрываем служебную функцию Supabase
-- rls_auto_enable() создаётся галочкой «Enable RLS on new tables automatically».
-- Это функция событийного триггера: вызывать её через API незачем.
-- Триггер продолжает работать (права EXECUTE для событийных триггеров не проверяются).
-- =====================================================================
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
