export type Locale = 'en' | 'ar'

export const translations = {
  en: {
    header: {
      search: 'Search products...',
      cart: 'Cart',
      login: 'Login',
      signup: 'Sign Up',
    },
    home: {
      hero: {
        title: 'Big Deals Today',
        subtitle: 'Discover amazing products at unbeatable prices',
        cta: 'Shop Now',
      },
      categories: 'Shop by Category',
      products: 'Featured Products',
      noProducts: 'No products found',
    },
    auth: {
      login: {
        title: 'Login',
        emailOrMobile: 'Email or Mobile',
        password: 'Password',
        submit: 'Login',
        noAccount: "Don't have an account?",
        signupLink: 'Sign up',
        success: 'Login successful!',
      },
      signup: {
        title: 'Create Account',
        fullName: 'Full Name',
        mobile: 'Mobile',
        email: 'Email (Optional)',
        password: 'Password',
        confirmPassword: 'Confirm Password',
        submit: 'Create Account',
        haveAccount: 'Already have an account?',
        loginLink: 'Login',
        success: 'Account created successfully!',
        passwordMinLength: 'Password must be at least 8 characters',
        passwordMismatch: 'Passwords do not match',
      },
    },
    footer: {
      about: 'About',
      contact: 'Contact',
      terms: 'Terms',
      rights: 'All rights reserved',
    },
    categories: {
      clothing: 'Clothing & Shoes',
      electronics: 'Electronics',
      accessories: 'Mobile Accessories',
    },
  },
  ar: {
    header: {
      search: 'ابحث عن المنتجات...',
      cart: 'السلة',
      login: 'تسجيل الدخول',
      signup: 'إنشاء حساب',
    },
    home: {
      hero: {
        title: 'عروض كبيرة اليوم',
        subtitle: 'اكتشف منتجات رائعة بأسعار لا تقبل المنافسة',
        cta: 'تسوق الآن',
      },
      categories: 'تسوق حسب الفئة',
      products: 'المنتجات المميزة',
      noProducts: 'لم يتم العثور على منتجات',
    },
    auth: {
      login: {
        title: 'تسجيل الدخول',
        emailOrMobile: 'البريد الإلكتروني أو الجوال',
        password: 'كلمة المرور',
        submit: 'تسجيل الدخول',
        noAccount: 'ليس لديك حساب؟',
        signupLink: 'إنشاء حساب',
        success: 'تم تسجيل الدخول بنجاح!',
      },
      signup: {
        title: 'إنشاء حساب',
        fullName: 'الاسم الكامل',
        mobile: 'الجوال',
        email: 'البريد الإلكتروني (اختياري)',
        password: 'كلمة المرور',
        confirmPassword: 'تأكيد كلمة المرور',
        submit: 'إنشاء حساب',
        haveAccount: 'لديك حساب بالفعل؟',
        loginLink: 'تسجيل الدخول',
        success: 'تم إنشاء الحساب بنجاح!',
        passwordMinLength: 'يجب أن تكون كلمة المرور 8 أحرف على الأقل',
        passwordMismatch: 'كلمات المرور غير متطابقة',
      },
    },
    footer: {
      about: 'من نحن',
      contact: 'اتصل بنا',
      terms: 'الشروط',
      rights: 'جميع الحقوق محفوظة',
    },
    categories: {
      clothing: 'الملابس والأحذية',
      electronics: 'الإلكترونيات',
      accessories: 'إكسسوارات الجوال',
    },
  },
} as const

export function getTranslations(locale: Locale) {
  // Always return a valid translation object, fallback to 'en' if locale is invalid
  return translations[locale] || translations.en
}

