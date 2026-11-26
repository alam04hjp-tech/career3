
// File: src/config/toolsRegistry.ts

export interface ToolRegistryItem {
    id: string;
    name: string;
    path: string;
    category: 'PDF Utility' | 'Image Studio' | 'Form Utility' | 'Exam Analyzer';
    targetExam: 'SSC' | 'BANKING' | 'RAILWAY' | 'UPSC' | 'NEET' | 'ALL';
    isActive: boolean;
    isFeatured: boolean;
    metaTitle: string;
    metaDesc: string;
    icon?: string;
  }
  
  export const TOOLS_REGISTRY: ToolRegistryItem[] = [
    {
      id: 'form-tool',
      name: 'All-in-One Exam Form Master Tool',
      path: '/tools/form-tool',
      category: 'Form Utility',
      targetExam: 'SSC',
      isActive: true,
      isFeatured: true,
      metaTitle: '2025-26 All-in-One Exam Form Photo, 6x2cm Signature & PDF Tool | CareerSathi',
      metaDesc: 'Auto-resize photo, SSC 6x2cm signature, IBPS thumb, declaration & certificate PDFs in exact KB and DPI.',
    },
    {
      id: 'passport-photo-maker',
      name: 'AI Passport Photo Maker & A4 Print Studio',
      path: '/tools/passport-photo-maker',
      category: 'Image Studio',
      targetExam: 'SSC',
      isActive: true,
      isFeatured: true,
      metaTitle: 'Free AI Passport Size Photo Maker & A4 Sheet Printer | CareerSathi',
      metaDesc: 'Create studio-clarity passport photos online, change background color, add Name & Date, and print A4 sheets.',
    },
    {
      id: 'pdf-compressor',
      name: 'Exact KB PDF Compressor',
      path: '/tools/pdf-compressor',
      category: 'PDF Utility',
      targetExam: 'UPSC',
      isActive: true,
      isFeatured: true,
      metaTitle: 'Compress PDF to Exact 50KB, 100KB, 200KB Online Free | CareerSathi',
      metaDesc: 'Reduce marksheet and caste certificate PDF size to exact KB limits for government job forms.',
    },
    {
      id: 'jpg-to-pdf',
      name: 'JPG to PDF Converter & Merger',
      path: '/tools/jpg-to-pdf',
      category: 'PDF Utility',
      targetExam: 'RAILWAY',
      isActive: true,
      isFeatured: false,
      metaTitle: 'Free JPG to PDF Converter Online - Merge Certificate Photos | CareerSathi',
      metaDesc: 'Convert multiple marksheet and ID card photos into a single A4 PDF file instantly inside your browser.',
    },
    {
      id: 'bg-remover',
      name: 'AI Background Remover & Signature Studio',
      path: '/tools/bg-remover',
      category: 'Image Studio',
      targetExam: 'ALL',
      isActive: true,
      isFeatured: true,
      metaTitle: 'AI Background Remover & Signature Transparency Studio | CareerSathi',
      metaDesc: 'Remove background from portraits, passport photos, and signatures instantly in 1 browser tap. Privacy-first.',
    },
    {
      id: 'answer-key-analyzer',
      name: 'SSC & RRB Answer Key Score Calculator',
      path: '/tools/answer-key-analyzer',
      category: 'Exam Analyzer',
      targetExam: 'SSC',
      isActive: true,
      isFeatured: true,
      metaTitle: 'SSC & Railway Answer Key Marks & Rank Calculator by URL | CareerSathi',
      metaDesc: 'Paste your Digialm response sheet URL to calculate instant raw marks, negative marking, and section accuracy.',
    },
  ];