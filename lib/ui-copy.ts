import { c, type Copy } from './projects';

/** Shared editorial labels; product names and technology names remain unchanged. */
const labels: Record<string, Copy> = {
  'FULL-STACK TECH LEAD': c('TECH LEAD FULL-STACK', 'FULL-STACK TECH LEAD'),
  'MOBILE / NATIVE INTEGRATIONS': c(
    'MÓVIL / INTEGRACIONES NATIVAS',
    'MOBILE / NATIVE INTEGRATIONS',
  ),
  'COMMERCE / PAYMENTS / INVENTORY / APPLIED AI': c(
    'COMERCIO / PAGOS / INVENTARIO / IA APLICADA',
    'COMMERCE / PAYMENTS / INVENTORY / APPLIED AI',
  ),
  'OPERATIONS / FULL STACK': c(
    'OPERACIÓN / FULL STACK',
    'OPERATIONS / FULL STACK',
  ),
  'SYSTEMS INTEGRATION / 2025': c(
    'INTEGRACIÓN DE SISTEMAS / 2025',
    'SYSTEMS INTEGRATION / 2025',
  ),
  'ENGINEERING APPROACH': c('CRITERIO DE INGENIERÍA', 'ENGINEERING APPROACH'),
  'SELECTED WORK': c('PROYECTOS SELECCIONADOS', 'SELECTED WORK'),
  PROFILE: c('PERFIL', 'PROFILE'),
  CAREER: c('TRAYECTORIA', 'CAREER'),
  PROPOSALS: c('PROPUESTAS E INICIATIVA', 'PROPOSALS & INITIATIVE'),
  'ENGINEERING CAPABILITIES': c(
    'CAPACIDADES DE INGENIERÍA',
    'ENGINEERING CAPABILITIES',
  ),
  EXPERIENCE: c('EXPERIENCIA', 'EXPERIENCE'),
  TECHNOLOGIES: c('TECNOLOGÍAS', 'TECHNOLOGIES'),
  BACKGROUND: c('ANTECEDENTES', 'BACKGROUND'),
  PROBLEM: c('PROBLEMA', 'PROBLEM'),
  SOLUTION: c('SOLUCIÓN', 'SOLUTION'),
  RESULTS: c('RESULTADOS', 'RESULTS'),
  'TECHNICAL DETAIL': c('DETALLE TÉCNICO', 'TECHNICAL DETAIL'),
  'CI/CD básico': c('CI/CD básico', 'Basic CI/CD'),
  Inventory: c('Inventario', 'Inventory'),
  Orders: c('Pedidos', 'Orders'),
  Sales: c('Ventas', 'Sales'),
  'Cash closing': c('Corte de caja', 'Cash closing'),
  Frontend: c('Interfaz web', 'Frontend'),
  Mobile: c('Móvil', 'Mobile'),
  Cloud: c('Nube', 'Cloud'),
  MOBILE: c('MÓVIL', 'MOBILE'),
  CLOUD: c('NUBE', 'CLOUD'),
  'WEB / MOBILE': c('WEB / MÓVIL', 'WEB / MOBILE'),
  'API / SERVICES': c('API / SERVICIOS', 'API / SERVICES'),
  'DATA / CLOUD': c('DATOS / NUBE', 'DATA / CLOUD'),
  PRODUCT: c('PRODUCTO', 'PRODUCT'),
  SYSTEM: c('SISTEMA', 'SYSTEM'),
  ARCHITECTURE: c('ARQUITECTURA', 'ARCHITECTURE'),
  INTERFACE: c('INTERFAZ', 'INTERFACE'),
  SERVICES: c('SERVICIOS', 'SERVICES'),
  DATA: c('DATOS', 'DATA'),
  'POS · Concesiones': c('POS · Concesiones', 'POS · Concessions'),
};
export function uiCopy(label: string): Copy {
  return labels[label] ?? c(label, label);
}
