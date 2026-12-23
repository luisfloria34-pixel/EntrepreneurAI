// repo is public: operator details come from env (.env / EAS environment), not from git
export const OPERATOR = {
  name: process.env.EXPO_PUBLIC_OPERATOR_NAME ?? '[Name]',
  street: process.env.EXPO_PUBLIC_OPERATOR_STREET ?? '[Straße]',
  city: process.env.EXPO_PUBLIC_OPERATOR_CITY ?? '[Ort]',
  email: process.env.EXPO_PUBLIC_OPERATOR_EMAIL ?? '[E-Mail]',
};
