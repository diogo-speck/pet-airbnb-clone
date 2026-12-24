-- HospedaPet — localização aproximada dos espaços (seletor no mapa).
-- Idempotente: pode rodar mais de uma vez. Não contém segredos.
--
-- Privacidade: latitude/longitude guardam a região aproximada
-- (arredondada para ~100 m no app), nunca o endereço exato. As colunas
-- são públicas como o resto do catálogo (Listing já tem leitura
-- pública e escrita só do dono via RLS); nenhum grant novo é preciso
-- porque os grants existentes são da tabela inteira.

alter table "Listing" add column if not exists "latitude" double precision;
alter table "Listing" add column if not exists "longitude" double precision;

-- Coordenadas aproximadas (bairro) dos 17 lugares do catálogo inicial.
-- Só preenche onde ainda não há pino, para nunca sobrescrever a
-- marcação de um anfitrião real.
update "Listing" set "latitude" = -23.557, "longitude" = -46.685 where "id" = 'casa-vila-madalena' and "latitude" is null;
update "Listing" set "latitude" = -23.567, "longitude" = -46.702 where "id" = 'refugio-gatos-pinheiros' and "latitude" is null;
update "Listing" set "latitude" = -23.117, "longitude" = -46.550 where "id" = 'sitio-atibaia' and "latitude" is null;
update "Listing" set "latitude" = -23.601, "longitude" = -46.665 where "id" = 'creche-moema' and "latitude" is null;
update "Listing" set "latitude" = -27.435, "longitude" = -48.499 where "id" = 'casa-praia-florianopolis' and "latitude" is null;
update "Listing" set "latitude" = -22.918, "longitude" = -43.188 where "id" = 'cobertura-gatos-rio' and "latitude" is null;
update "Listing" set "latitude" = -25.443, "longitude" = -49.240 where "id" = 'casa-verde-curitiba' and "latitude" is null;
update "Listing" set "latitude" = -19.935, "longitude" = -43.936 where "id" = 'creche-savassi' and "latitude" is null;
update "Listing" set "latitude" = -23.589, "longitude" = -46.634 where "id" = 'passeio-ibirapuera' and "latitude" is null;
update "Listing" set "latitude" = -23.535, "longitude" = -46.679 where "id" = 'visitas-com-bia' and "latitude" is null;
update "Listing" set "latitude" = -12.964, "longitude" = -38.507 where "id" = 'casa-santo-antonio' and "latitude" is null;
update "Listing" set "latitude" = -22.945, "longitude" = -43.180 where "id" = 'casa-tutor-botafogo' and "latitude" is null;
update "Listing" set "latitude" = -23.538, "longitude" = -46.676 where "id" = 'treino-perdizes' and "latitude" is null;
update "Listing" set "latitude" = -22.932, "longitude" = -43.176 where "id" = 'treino-rio-botafogo' and "latitude" is null;
update "Listing" set "latitude" = -23.564, "longitude" = -46.698 where "id" = 'toca-senior-pinheiros' and "latitude" is null;
update "Listing" set "latitude" = -23.604, "longitude" = -46.662 where "id" = 'territorio-exotico-moema' and "latitude" is null;
update "Listing" set "latitude" = -25.453, "longitude" = -49.281 where "id" = 'santuario-1x1-curitiba' and "latitude" is null;
