import { Menu } from '@molulabs/ds';

const noop = () => {};

// The list a ⋮ opens (RowActions shows the same one)
export const Actions = () => (
  <Menu label="Acciones" onClose={noop} style={{ width: 220 }} items={[
    { label: 'Ver detalle', icon: 'ti-eye' },
    { label: 'Duplicar', icon: 'ti-copy' },
    { label: 'Archivar', icon: 'ti-archive', disabled: true },
    { divider: true },
    { label: 'Anular', icon: 'ti-trash', tone: 'danger' },
  ]} />
);

// The SideNav's user menu: links and a divider above an item
export const UserMenu = () => (
  <Menu label="Opciones de usuario" onClose={noop} style={{ width: 220 }} items={[
    { key: 'perfil', label: 'Configurar mi usuario', icon: 'ti-user-cog', href: '#perfil' },
    { key: 'password', label: 'Cambiar contraseña', icon: 'ti-key', href: '#password' },
    { key: 'logout', label: 'Cerrar sesión', icon: 'ti-logout', divider: true },
  ]} />
);
