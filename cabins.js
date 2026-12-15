/* =====================================================================
   ملف بيانات العارض: هذا هو الملف الوحيد الذي تعدّلينه.
   whatsapp : رقم الواتساب بالصيغة الدولية بدون + ليظهر زر الإرسال
   options  : لوحات الطلب الداخلية (cop) والخارجية (lop)
   defaults : اللوحة التي تظهر أولًا في كل كابينة
   yaw      : الاتجاه الأفقي بالدرجات (0 = منتصف الصورة، موجب = يمين)
   pitch    : الارتفاع بالدرجات (موجب = أعلى)
   patches  : أماكن صور اللوحات داخل المشهد، لا تُعدّل يدويًّا
   ===================================================================== */
window.VIEWER = {
 brand: "ألفا الذهبية للمصاعد",
 site: "alfagolden.com",
 logo: "logo.png",
 whatsapp: "966506086333",
 demoNote: "تصميم ثلاثي الأبعاد مبني على صور الكبائن واللوحات، والمقاسات تقريبية",
 options: {
  cop: {
   title: "لوحة الطلب الداخلية",
   view: "in",
   look: { yaw: 112, pitch: -6 },
   items: [
    { id: "c1", name: "أسود لامع", image: "panels/c1.jpg" },
    { id: "c2", name: "ستانلس بواجهة سوداء", image: "panels/c2.jpg" },
    { id: "c3", name: "أبيض", image: "panels/c3.jpg" },
    { id: "c4", name: "ذهبي بواجهة سوداء", image: "panels/c4.jpg" }
   ]
  },
  lop: {
   title: "لوحة الطلب الخارجية",
   view: "lobby",
   look: { yaw: 24, pitch: -9 },
   items: [
    { id: "l1", name: "ستانلس بواجهة سوداء", image: "panels/l1.jpg" },
    { id: "l2", name: "رمادي هيرلاين بمفتاح", image: "panels/l2.jpg" },
    { id: "l3", name: "ذهبي بواجهة سوداء", image: "panels/l3.jpg" },
    { id: "l4", name: "أبيض", image: "panels/l4.jpg" }
   ]
  }
 },
 cabins: [
  {
   id: "oval",
   name: "المرآة البيضاوية",
   about: "خشب بألواح منحنية على معدن أسود عاكس",
   defaults: { cop: "c2", lop: "l1" },
   views: {
    in: {
     label: "داخل الكابينة",
     image: "pano/oval-in.jpg",
     preview: "pano/oval-in-s.jpg",
     start: { yaw: 16, pitch: 2 },
     option: "cop",
     patches: [
      { id: "c1", image: "pano/oval-in-c1a.jpg", x: 3140, y: 704 },
      { id: "c1", image: "pano/oval-in-c1b.jpg", x: 1683, y: 864 },
      { id: "c1", image: "pano/oval-in-c1l.jpg", x: 274, y: 796 },
      { id: "c2", image: "pano/oval-in-c2a.jpg", x: 3140, y: 705 },
      { id: "c2", image: "pano/oval-in-c2b.jpg", x: 1683, y: 865 },
      { id: "c2", image: "pano/oval-in-c2l.jpg", x: 274, y: 797 },
      { id: "c3", image: "pano/oval-in-c3a.jpg", x: 3140, y: 705 },
      { id: "c3", image: "pano/oval-in-c3b.jpg", x: 1683, y: 865 },
      { id: "c3", image: "pano/oval-in-c3l.jpg", x: 274, y: 797 },
      { id: "c4", image: "pano/oval-in-c4a.jpg", x: 3140, y: 705 },
      { id: "c4", image: "pano/oval-in-c4b.jpg", x: 1683, y: 865 },
      { id: "c4", image: "pano/oval-in-c4l.jpg", x: 274, y: 797 }
     ],
     look: { yaw: 150, pitch: -6 },
     spots: [
      { yaw: 180, pitch: -13, go: "lobby", title: "الخروج إلى الردهة" },
      { yaw: 141, pitch: 26, panel: "cop", title: "لوحة الطلب الداخلية" },
      { yaw: 0, pitch: 8, title: "المرآة البيضاوية", text: "مرآة بيضاوية داخل إطار خشبي منحنٍ في منتصف الجدار الخلفي." },
      { yaw: -92, pitch: -8, title: "الجدران الجانبية", text: "ألواح خشبية منحنية ومتداخلة بحواف معدنية لامعة، تظهر بينها خلفية من المعدن الأسود العاكس." },
      { yaw: -30, pitch: 62, title: "السقف", text: "سقف أسود عاكس تتوسطه وردة إضاءة بثماني بتلات، تحيط بها حلقات من النقاط المضيئة." },
      { yaw: -35, pitch: -60, title: "الأرضية", text: "رخام أحمر داكن بعروق بيضاء." }
     ]
    },
    lobby: {
     label: "ردهة المصعد",
     image: "pano/oval-lobby.jpg",
     preview: "pano/oval-lobby-s.jpg",
     start: { yaw: 8, pitch: -4 },
     option: "lop",
     patches: [
      { id: "l1", image: "pano/oval-lobby-l1h.jpg", x: 2229, y: 1024 },
      { id: "l2", image: "pano/oval-lobby-l2h.jpg", x: 2229, y: 1024 },
      { id: "l3", image: "pano/oval-lobby-l3h.jpg", x: 2229, y: 1024 },
      { id: "l4", image: "pano/oval-lobby-l4h.jpg", x: 2229, y: 1024 }
     ],
     look: { yaw: 20, pitch: -9 },
     spots: [
      { yaw: 0, pitch: -9, go: "in", title: "الدخول إلى الكابينة" },
      { yaw: 31, pitch: -12, panel: "lop", title: "لوحة الطلب الخارجية" },
      { yaw: -23, pitch: 4, title: "إطار الباب", text: "إطار عريض من الحجر الطبيعي، بداخله باب من الستانلس المصقول يفتح من المنتصف." },
      { yaw: 31, pitch: 6, title: "الإنتركم الخارجي", text: "سماعة اتصال بيضاء فوق لوحة الطلب." }
     ]
    }
   }
  },
  {
   id: "wood",
   name: "الخشب والأسود",
   about: "جدران خشبية دافئة مع معدن أسود ومرآة خلفية",
   defaults: { cop: "c1", lop: "l1" },
   views: {
    in: {
     label: "داخل الكابينة",
     image: "pano/wood-in.jpg",
     preview: "pano/wood-in-s.jpg",
     start: { yaw: 12, pitch: -4 },
     option: "cop",
     patches: [
      { id: "c1", image: "pano/wood-in-c1a.jpg", x: 3207, y: 704 },
      { id: "c1", image: "pano/wood-in-c1b.jpg", x: 2207, y: 864 },
      { id: "c1", image: "pano/wood-in-c1l.jpg", x: 794, y: 864 },
      { id: "c2", image: "pano/wood-in-c2a.jpg", x: 3207, y: 705 },
      { id: "c2", image: "pano/wood-in-c2b.jpg", x: 2207, y: 866 },
      { id: "c2", image: "pano/wood-in-c2l.jpg", x: 794, y: 866 },
      { id: "c3", image: "pano/wood-in-c3a.jpg", x: 3207, y: 705 },
      { id: "c3", image: "pano/wood-in-c3b.jpg", x: 2207, y: 865 },
      { id: "c3", image: "pano/wood-in-c3l.jpg", x: 794, y: 863 },
      { id: "c4", image: "pano/wood-in-c4a.jpg", x: 3207, y: 705 },
      { id: "c4", image: "pano/wood-in-c4b.jpg", x: 2207, y: 866 },
      { id: "c4", image: "pano/wood-in-c4l.jpg", x: 794, y: 866 }
     ],
     spots: [
      { yaw: 180, pitch: -6, go: "lobby", title: "الخروج إلى الردهة" },
      { yaw: 115, pitch: 27, panel: "cop", title: "لوحة الطلب الداخلية" },
      { yaw: 0, pitch: 4, title: "المرآة الخلفية", text: "مرآة بكامل الارتفاع من لوحين في منتصف الجدار الخلفي." },
      { yaw: 24, pitch: -36, title: "الدرابزين", text: "درابزين مستقيم من الستانلس المصقول على الجدار الخلفي." },
      { yaw: -72, pitch: 2, title: "الجدران الجانبية", text: "ألواح خشبية بلون دافئ، مع وزرة سوداء أسفل الجدار." },
      { yaw: 140, pitch: 2, title: "الإنتركم", text: "سماعة اتصال داخلي بيضاء بجانب لوحة الطلب." },
      { yaw: -35, pitch: 52, title: "السقف", text: "إطار أسود مقسّم إلى لوحات إضاءة بيضاء، مع فتحة تهوية في المنتصف." },
      { yaw: -40, pitch: -58, title: "الأرضية", text: "رخام فاتح بإطار عريض من الرخام الداكن." }
     ]
    },
    lobby: {
     label: "ردهة المصعد",
     image: "pano/wood-lobby.jpg",
     preview: "pano/wood-lobby-s.jpg",
     start: { yaw: 6, pitch: -4 },
     option: "lop",
     patches: [
      { id: "l1", image: "pano/wood-lobby-l1h.jpg", x: 2297, y: 1024 },
      { id: "l2", image: "pano/wood-lobby-l2h.jpg", x: 2297, y: 1024 },
      { id: "l3", image: "pano/wood-lobby-l3h.jpg", x: 2297, y: 1024 },
      { id: "l4", image: "pano/wood-lobby-l4h.jpg", x: 2297, y: 1024 }
     ],
     spots: [
      { yaw: 0, pitch: -8, go: "in", title: "الدخول إلى الكابينة" },
      { yaw: 33.5, pitch: -11, panel: "lop", title: "لوحة الطلب الخارجية" },
      { yaw: -22, pitch: 4, title: "إطار الباب", text: "إطار خشبي داكن وعميق حول باب أسود يفتح من المنتصف." },
      { yaw: 33, pitch: 10, title: "الإنتركم الخارجي", text: "سماعة اتصال بيضاء فوق لوحة الطلب." }
     ]
    }
   }
  },
  {
   id: "gold",
   name: "الشمبانيا الكلاسيكية",
   about: "معدن شمبانيا بنقوش هندسية وأرضية كريمية",
   defaults: { cop: "c4", lop: "l3" },
   views: {
    in: {
     label: "داخل الكابينة",
     image: "pano/gold-in.jpg",
     preview: "pano/gold-in-s.jpg",
     start: { yaw: 12, pitch: -4 },
     option: "cop",
     patches: [
      { id: "c1", image: "pano/gold-in-c1a.jpg", x: 3207, y: 704 },
      { id: "c1", image: "pano/gold-in-c1b.jpg", x: 2207, y: 864 },
      { id: "c1", image: "pano/gold-in-c1l.jpg", x: 794, y: 864 },
      { id: "c2", image: "pano/gold-in-c2a.jpg", x: 3207, y: 705 },
      { id: "c2", image: "pano/gold-in-c2b.jpg", x: 2207, y: 865 },
      { id: "c2", image: "pano/gold-in-c2l.jpg", x: 794, y: 865 },
      { id: "c3", image: "pano/gold-in-c3a.jpg", x: 3207, y: 706 },
      { id: "c3", image: "pano/gold-in-c3b.jpg", x: 2207, y: 865 },
      { id: "c3", image: "pano/gold-in-c3l.jpg", x: 794, y: 865 },
      { id: "c4", image: "pano/gold-in-c4a.jpg", x: 3207, y: 705 },
      { id: "c4", image: "pano/gold-in-c4b.jpg", x: 2207, y: 865 },
      { id: "c4", image: "pano/gold-in-c4l.jpg", x: 794, y: 865 }
     ],
     spots: [
      { yaw: 180, pitch: -6, go: "lobby", title: "الخروج إلى الردهة" },
      { yaw: 115, pitch: 27, panel: "cop", title: "لوحة الطلب الداخلية" },
      { yaw: 0, pitch: 4, title: "المرآة الخلفية", text: "مرآة بكامل الارتفاع بخطوط رأسية محفورة على الجانبين." },
      { yaw: -72, pitch: 4, title: "الجدران الجانبية", text: "معدن شمبانيا لامع بإطار هندسي محفور وزوايا متشابكة." },
      { yaw: -35, pitch: 52, title: "السقف", text: "لوحة إضاءة كبيرة واحدة، مع وحدة إضاءة في كل زاوية." },
      { yaw: -40, pitch: -58, title: "الأرضية", text: "رخام كريمي بإطار بني تتشابك المربعات في زواياه." }
     ]
    },
    lobby: {
     label: "ردهة المصعد",
     image: "pano/gold-lobby.jpg",
     preview: "pano/gold-lobby-s.jpg",
     start: { yaw: 6, pitch: -4 },
     option: "lop",
     patches: [
      { id: "l1", image: "pano/gold-lobby-l1h.jpg", x: 2297, y: 1024 },
      { id: "l2", image: "pano/gold-lobby-l2h.jpg", x: 2297, y: 1024 },
      { id: "l3", image: "pano/gold-lobby-l3h.jpg", x: 2297, y: 1024 },
      { id: "l4", image: "pano/gold-lobby-l4h.jpg", x: 2297, y: 1024 }
     ],
     spots: [
      { yaw: 0, pitch: -8, go: "in", title: "الدخول إلى الكابينة" },
      { yaw: 33.5, pitch: -11, panel: "lop", title: "لوحة الطلب الخارجية" },
      { yaw: -22, pitch: 4, title: "إطار الباب", text: "إطار بلون الشمبانيا حول باب من المعدن نفسه يفتح من المنتصف." }
     ]
    }
   }
  },
  {
   id: "dark",
   name: "الستانلس الداكن",
   about: "ستانلس داكن مع زجاج أسود وخطّي إضاءة",
   defaults: { cop: "c2", lop: "l2" },
   views: {
    in: {
     label: "داخل الكابينة",
     image: "pano/dark-in.jpg",
     preview: "pano/dark-in-s.jpg",
     start: { yaw: 40, pitch: -2 },
     option: "cop",
     patches: [
      { id: "c1", image: "pano/dark-in-c1a.jpg", x: 3207, y: 704 },
      { id: "c1", image: "pano/dark-in-c1b.jpg", x: 2207, y: 864 },
      { id: "c1", image: "pano/dark-in-c1l.jpg", x: 794, y: 864 },
      { id: "c2", image: "pano/dark-in-c2a.jpg", x: 3207, y: 705 },
      { id: "c2", image: "pano/dark-in-c2b.jpg", x: 2207, y: 863 },
      { id: "c2", image: "pano/dark-in-c2l.jpg", x: 794, y: 865 },
      { id: "c3", image: "pano/dark-in-c3a.jpg", x: 3207, y: 705 },
      { id: "c3", image: "pano/dark-in-c3b.jpg", x: 2207, y: 862 },
      { id: "c3", image: "pano/dark-in-c3l.jpg", x: 794, y: 865 },
      { id: "c4", image: "pano/dark-in-c4a.jpg", x: 3207, y: 705 },
      { id: "c4", image: "pano/dark-in-c4b.jpg", x: 2207, y: 864 },
      { id: "c4", image: "pano/dark-in-c4l.jpg", x: 794, y: 865 }
     ],
     spots: [
      { yaw: 180, pitch: -6, go: "lobby", title: "الخروج إلى الردهة" },
      { yaw: 115, pitch: 27, panel: "cop", title: "لوحة الطلب الداخلية" },
      { yaw: 0, pitch: 4, title: "الجدار الخلفي", text: "لوح عريض من الستانلس الداكن المصقول، يحدّه خطّا إضاءة رأسيان." },
      { yaw: -82, pitch: 4, title: "الجدران الجانبية", text: "ستانلس داكن يتوسطه لوح عاكس داكن." },
      { yaw: -35, pitch: 52, title: "السقف", text: "أربع لوحات إضاءة مربعة داخل إطار أسود، مع وحدات إضاءة حول المحيط." },
      { yaw: -40, pitch: -58, title: "الأرضية", text: "رخام أبيض معرّق بإطار من الرخام الأسود وخط داخلي رفيع." }
     ]
    },
    lobby: {
     label: "ردهة المصعد",
     image: "pano/dark-lobby.jpg",
     preview: "pano/dark-lobby-s.jpg",
     start: { yaw: 6, pitch: -4 },
     option: "lop",
     patches: [
      { id: "l1", image: "pano/dark-lobby-l1h.jpg", x: 2297, y: 1024 },
      { id: "l2", image: "pano/dark-lobby-l2h.jpg", x: 2297, y: 1024 },
      { id: "l3", image: "pano/dark-lobby-l3h.jpg", x: 2297, y: 1024 },
      { id: "l4", image: "pano/dark-lobby-l4h.jpg", x: 2297, y: 1024 }
     ],
     spots: [
      { yaw: 0, pitch: -8, go: "in", title: "الدخول إلى الكابينة" },
      { yaw: 33.5, pitch: -11, panel: "lop", title: "لوحة الطلب الخارجية" },
      { yaw: -22, pitch: 4, title: "إطار الباب", text: "إطار خشبي داكن وعميق حول باب من الستانلس الداكن." }
     ]
    }
   }
  }
 ]
};
