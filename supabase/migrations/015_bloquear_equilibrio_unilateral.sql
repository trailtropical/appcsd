-- ══ Equilíbrio Unilateral (teste do check-up) fora dos treinos no app 1.1.2 ══
-- APLICADA em 24/dez/2026. O app 1.1.2 das lojas não tem FORA_DO_PLANO, mas respeita
-- protocol_blocks. Pode ser desfeita quando todos estiverem numa build com FORA_DO_PLANO.

-- 1) Alunos atuais
insert into public.protocol_blocks (user_id, exercise_id)
select p.id, 'g_equilibrio'
from public.profiles p
join auth.users u on u.id = p.id
where not exists (
  select 1 from public.protocol_blocks b
  where b.user_id = p.id and b.exercise_id = 'g_equilibrio'
    and b.active and b.session_idx is null
);

-- 2) Alunos novos: bloqueia automaticamente
create or replace function public.bloquear_equilibrio_novo_aluno()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.protocol_blocks (user_id, exercise_id)
  values (new.id, 'g_equilibrio');
  return new;
exception when others then
  return new; -- nunca atrapalha o cadastro
end;
$$;

create or replace trigger trg_bloquear_equilibrio
after insert on public.profiles
for each row execute function public.bloquear_equilibrio_novo_aluno();
