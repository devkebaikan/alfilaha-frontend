/**
 * Admin Dashboard Color Utilities
 * Konsistensi warna untuk semua komponen admin
 * Primary: Teal (#0c7f6e)
 * Delete/Danger: Red
 */

// Button Classes
export const BUTTON_CLASSES = {
  primary: "bg-PrimaryColor-0 hover:bg-PrimaryColor-0/90 text-white",
  secondary: "bg-surface2 hover:bg-surface2/80 text-HeadingColor-0 border border-BorderColor-0",
  danger: "bg-red-600 hover:bg-red-700 text-white",
};

// Icon Classes (untuk Edit, View, dll - bukan Delete)
export const ICON_CLASSES = {
  edit: "text-PrimaryColor-0 hover:bg-PrimaryColor-0/10",
  view: "text-PrimaryColor-0 hover:bg-PrimaryColor-0/10",
  delete: "text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10",
};

// Badge/Status Classes  
export const BADGE_CLASSES = {
  // Status aktif/success
  active: "bg-PrimaryColor-0/10 dark:bg-PrimaryColor-0/20 text-PrimaryColor-0 border-PrimaryColor-0/30",
  success: "bg-PrimaryColor-0/10 dark:bg-PrimaryColor-0/20 text-PrimaryColor-0",
  
  // Status warning
  warning: "bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300",
  pending: "bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300",
  
  // Status error/inactive
  error: "bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-300",
  inactive: "bg-gray-100 dark:bg-gray-500/20 text-gray-700 dark:text-gray-300",
  
  // Status info (ganti dari blue ke teal)
  info: "bg-PrimaryColor-0/10 dark:bg-PrimaryColor-0/20 text-PrimaryColor-0",
  draft: "bg-gray-100 dark:bg-gray-500/20 text-gray-700 dark:text-gray-300",
};

// Toast Notification Classes
export const TOAST_CLASSES = {
  success: "bg-PrimaryColor-0/10 dark:bg-PrimaryColor-0/20 border-PrimaryColor-0/30 dark:border-PrimaryColor-0/40 text-PrimaryColor-0",
  error: "bg-red-100 dark:bg-red-500/20 border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-300",
  warning: "bg-amber-100 dark:bg-amber-500/20 border-amber-200 dark:border-amber-500/30 text-amber-700 dark:text-amber-300",
  info: "bg-PrimaryColor-0/10 dark:bg-PrimaryColor-0/20 border-PrimaryColor-0/30 dark:border-PrimaryColor-0/40 text-PrimaryColor-0",
};

// Helper Functions
export const getButtonClass = (variant = 'primary') => {
  return `px-4 py-2.5 rounded-lg font-medium transition-colors shadow-md hover:shadow-lg ${BUTTON_CLASSES[variant]}`;
};

export const getIconButtonClass = (variant = 'edit') => {
  return `p-2 rounded-lg transition-colors ${ICON_CLASSES[variant]}`;
};

export const getBadgeClass = (status = 'info') => {
  return `inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${BADGE_CLASSES[status]}`;
};

// Dropdown menu classes (consistent dengan InventarisManager)
export const DROPDOWN_CLASSES = {
  container: "absolute right-0 top-full mt-1 w-40 bg-card border border-BorderColor-0 rounded-lg shadow-lg z-50 overflow-hidden",
  item: "w-full px-4 py-2.5 text-left flex items-center gap-2 hover:bg-PrimaryColor-0/10 transition-colors text-HeadingColor-0",
  itemDelete: "w-full px-4 py-2.5 text-left flex items-center gap-2 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors text-HeadingColor-0 border-t border-BorderColor-0",
  iconEdit: "text-PrimaryColor-0",
  iconDelete: "text-red-600 dark:text-red-400",
};
