/* ============================================================
   নিউজ টেমপ্লেট মেকার — Blood Network Baraikhali Admin
   ------------------------------------------------------------
   ক্যানভাসে আঁকা নিউজ/পোস্টার টেমপ্লেট (চ্যানেল ২৪ স্টাইল: ছবি + ছোট শিরোনাম, সর্বোচ্চ ৩ লাইন)।
   • সব লেখা, ছবি, রং ও সাইজ এডিট করা যায়
   • PNG / JPG ডাউনলোড, শেয়ার, ক্যাপশন কপি
   • এক ক্লিকে "সংবাদ" হিসেবে সাইটে প্রকাশ
   • ডোনেশন রেকর্ড থেকে ডোনারের তথ্য অটো-ফিল
   admin/index.html-এর গ্লোবাল ফাংশন ব্যবহার করে:
   landingData, showToast, genId, uploadImageToDrive,
   syncListToFirebase, renderNewsList (সবই ঐচ্ছিকভাবে চেক করা হয়)
   ============================================================ */
(function () {
  "use strict";
  var host = document.getElementById("posterApp");
  if (!host) return;

  /* ---------- ছোট সহায়ক ---------- */
  var FONT_B = '"Hind Siliguri","Noto Sans Bengali","Noto Sans","Segoe UI",Arial,sans-serif';
  var FONT_L = '"Inter","Segoe UI",Arial,sans-serif';
  var BNUM = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  var MONTHS = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
  var BLOODS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
  var LOGO_FALLBACK = "../assets/images/icon-512.png";
  /* লোগো ভেতরেই বসানো — তাই ডাউনলোডে ক্যানভাস "tainted" হয় না, ইন্টারনেট ছাড়াও কাজ করে */
  var LOGO_SRC = "data:image/webp;base64,UklGRoJDAABXRUJQVlA4IHZDAAAw5wCdASoAAgACPikUiUMhoSERKVSwGAKEsbd+DHeK/+/rf5D+MVc/o/4qf37/ef6D5pOFemTt/3C/u/+1/0n4K5RWFf7H90nwdeSfk/9s/tH+J/zX9y///zP/tv5e/JP7mPcA/hH8i/v/9f/xf+c/vf///4X09/7H2yfuX/ePYB/U/63/s/8R+5X7//cR/h/9v/SPcn/Wv71/yP6Z/ofkA/m/9Q++D4xPYQ/eL2A/55/c/95+dXy7f6b/sf5/9+f+X9mH7Lf9f/Kfvr9Cf81/rn+8/PD5AP+T6gH++///udfwD9+ve38I/0P9X/S3/B+Y79q/pv9w/Yf+we0f4h9t/TPyB/uXVJ9A/r/M/+I/Wj7p/V/2s/wn7pfKH+M8R/jh/Z/2P2Avw3+Qf3j+sftp+T3z+vruaFAH6f/Yf8n/hP3O/wfprfvfoX9lf8P9qX2Afzr+l/5X+//tt/cf///+vwD/g+Bh657AH81/qv+T/wX5JfTJ+5/8b/Ff6X92Pa/+Wf3P/gf4T/RfIb/Kf6X/sv7t/m//T/pP/////vA9fn7Vext+uH/nWVMmxAJ2QE7ICdkBOyAnZAM6cfeozSPtqiDzqfesqZMkZ2adRbNsZM3zs07IBk42WP1haaxk6kaZX2WTYgE7FX3jeaVTLcVQVURqNVqtVqv5ERqNVqtVrhZvGbiZKIRHXBQAgORWz46gUSkVligTgKKrmNphf/VWwjxYgKv+3BmGTw4jzppwHNV8d0fQCiUlXw8c1UxutLXrJegqQcI0xj35ezpTJWD/5s/kcoYWt0Df82zwlEc8hDR/9OQ2PcaP8PqtAdToPiLA5VVEajNPt3GVB9fjTyExIjcx2xVfMxxQktqlLTsBLU5nML9tVfbv1LzQ5c9GR+ckkktReHw+cI0GChaZRUEsdsaU2Rtc4BQSkhIh0Qtb++d1srlGyhlBpch7YEeiNdBoNzXVUdbnKvETUnKpVM2wFErK3b/qXveSNr1OwGDnqE/Ij1I6Fl6A/MyXQwDS9mJdPuqp9+EE/eGYVCnLlx9738ZIAHruysizljTgwi0teckkknnUWzWX0GiHyquaSd20K9TnGZkutaGGyCG4nOupLSbxnHuhxSSdrdPSbQTPC1Wq+4FIomr52ahZ/gDymlAfEM5EOE/9a/rNdo2rOIqQAk/bbM0cFUZ5sQfqRaa5fxz7I/LZwNG4B7+s2pm+CK1X1hM3jFSr6pRKQ3sREteJ8EvQ0RwucVlDI/Xsd+G7N1er7i95wNEW/CvzTFeSsmt/C2aFlLH5//BwdZP7eWC2yS1T3qaRMajOvdn+zNkx/EaGyr7wh9q1WqBR8R3x0NPjy7EZoE3chqyx5ZB/HJl08mW+1SO8C15btJNXw2jTSN6vf3xMpm0uUmIx2OgL840avTfTuDVrNrHfJHR43NvSU42/Fs4w0R7p4SxJP7Yy+pSJWo4KvO1Xg3KA+zHb8ErY/s3C0MsRjr779ms2xjOQFPWNtFlewGWZxsDuRSgjLQMtdh+dgCfdHntiOliuBosBYZrvs0c6Jew2sWOlIU9tzH5Zp0HAmA5lf6/6ZkdcI1v3WH6H1uyPjZn+FJx7J/raf1JPl2b2DVr0JJshBhiAgwi1G9neT6U061m1jvkkssCnShokhRysW/OKjThhdBoPux4me3+qInfBGnJxzT7+jWv3YgdoAYgGKEqyhAB32iapemKQEYb5JLUZgBaofDEzBbvF20oV8GI6/4n426z7O8KyfhYaKWyeYC0tWhqRnjZv5OUk8kYPK0Ro8eWyxMYOa+SOeQEqchj90m8oBDf9Lq3A5Rb4I3OAMmiRs43NsIhHZEbi9s1pqmKepmmLo8J3sDKOK79AbtG+V/ua8u3drVUH+fh9kEzBtLQVeTZr5z0Xb/CPEckujJQcwPAjAQQTLNd0kBJvHTwUMZ9qlUOM5zuG2x26sDXCXti3OCmXaVzpUfhxQ9kaNSvfRgfIeoCEgEtQOGvDryKxhxRnZoZvY5xZNwhEFxUgmvMltOW4Ovqvgj6Qu5RXz5Atikjebno1fFf/1Y//R1j7mtzFviz/bsWL45vtVn284tfUAZDF3NwjYzWfSquRHBrJGckwW748inqP0FOwxifw6TVNuuJOMlLf2Cmj3iNX5UsQhOTZ9uOidjYUv/09ytS+lIiJnovWs8XCUmvMnid1yaYZuUbs0/ep3gMz/wFA09sXZPeq31XybQpF+nxCIeBwFHVQzTQl71SQUspq4kjrF9yAVcvLszax3+ZkCpARYTA1uyXdICeVDrG3d6bBQn6ABOyYyH4lH9yl1RAzNZtiZJJJJZY1WubF9/ZMfcFlEXYxk4WmZrUE5VKpVKpVKpVKvqqrR48tnU8TgVzmOSSSTsmPuBSVcxqNV/I12POY7LGuKqJuC80qlUqlUq9BgikUikUikVhNEWzWazaw/D7VqvuBSKRWXYV9lN9/Z04+13qMwvnZpm5gAP7/Ms4C0gROomIhBIui1tgH3IFptiGLIiFF7WnAee93KnLzRcZ9MA9cN+7zHAGvdoiWalDiLClY3mpehNiMEJVxHj+/BDwSYY6YvwLnWITp6cSQAceB4AMSQAAu5ADIv0BHI12DO+Dtb1BehZZ1D6EjqUWyZRvxIfcGsukoVncxLxl4BVrVJNcbaWAdwGDtK0NEhcrCxDm+gwFCfxvGNXWJu3+4DtSVsSe97p96Er8+WyOpdfwBcJSftt78J/U7/g9B5JCAiHOhFXKk1THx5nbaMGmb9bviyCfQFbeeWAYaGg+gjqhDiBGMzthRE/EPdvoWiO0OcFVWQ27X0PM8tuDGrT9XZv8xDsd/qNFU4Z8+fOEL1QAS9CwDdN/tNosO5qSuJlLAySPWfu0dqnNwvVYy4Hjiwk+plM5NbleDC2+89s7s13/IP+PKj8nT/hB0NuEHmtI89pHNXzEwS4ctXcLuExgtxbCUUvhptuytQcoG6Ec2Z9PwkdGlMnVQzPfryvXzbOWcvDOBlosxr8al0ACrxiVYkMV1uWemuhmhhFVUYPcfoxijHSki6F5lQRgOCowH1SXchGcZCKeqTNDHOLBc4Jl/k04Fj1XZtdhDdVPRRm6Suz7/Ag4bVi8AH+IqRxaHwDUMKx/Kar0nu4tQAL99OZtwcEjIHd6RcEGhJX40COJFw8ZthtOh+EP5LL9eORAtF0wBS427kOrfry7/uCVlAU6IbHzgC6CnqSaJav7PcljhADpNf+61GUYGRez5nmKQA7WL0aOMnnZnIHMlWIySOl/jvl3Fro2Nn0Veln5ngSGthmnaabshZ8juN4v37aOVn/UsLQQ3l1R6z3KebCgl2lEaSEclQ6r0Bd/qzhdi903Pm4/E6nGrLq44Bn6+tVg/t/5bHNU9sTa3jIWah2aUytvsSV3KAz6uz4Ykj2iZIALXByvTPi3FMmby6PV3zfSzkKs7XxryqRtRpVjEq0Od2FPHLeA0i1GE9Dq+aMC5vWS8g2JjPwnaMJ7IBuZ24UnqZ9USOov/Up1OTWDwXxnxGsLkFsmWwmO6GPR8/cGnvbHgPUkwgDO9fouDImTxdfSZzVqxVVgvuX3jU7JPKjUmDfXtRS+XKYlrTKOCteIZmAszpdjkYSNDW3eoHZvU4e6LDy19WfcPiLnE8rIWilmBitwhaBN6nK1afg3r2jM7E2SBF19ePudN2z4NoBMr1jPUrBvLcJMt5yzDMx9mDFXNJA1TtOvua2eZ6mUgDSpeyIDzLXn8vt2ONNsOAM330pK/zKhuVXLTN6uZudBL4gPv5qAVxQ5BgHrP3wtAI3E9QKXbLJUAUVB1Oi6xsNvz1TKK31KDP7mizXdP7yoIlz2PJO4zrNZ2j8wpQ+JEwdKlwfNvX01jtPQjByL6J4Ld5iNlJRygyAnUhGCY1IsfiGDumxDmnfhv9TkLF6v92+g1kg71JgYNT+v5HBUnWwlcNtswkAb68wOPchVgIyHPL0e5P470E1ZGvSfbkf54weM8pQnosbzOyHPhHsT/olJyCTukBD4hS9cV9KNsaDxZHuh4T47psDaapTkbxigopzjh1ip8ortlMSrrAwM/L2EJfcKjL+WRhpmNf9MNplE/QbFaESH76c8UJRGRPYtD56S426B0dLKj1oL1SuDTj41g1g7NbwBIRkk16SYceEZi8DgLqV2/gYr9uKwi5YORMUCXRKJUaMV/WbJt24akBwgkGsIKgHmVoducGX+CszB+6zm+d1uGsgo7n2vuCuAHrSPsi90LXl8nANrDCnx1oaXtbSFK2XWIQyav0KjyaWEdbuR8t9vD0KYrnRrMgtit8mJ3n9FNHCz8tQ9PyAMx3W+au5eBzXZwYqHU8U+C0sg6O/7PGrUDwbfdpKkJe9Rd9/xvI3ozX84+uyiHLprOJoC7F79Vu+EwrqUM3aZGdd5QDhe1N5dSAwAefg49W6wy0T7aDP9aQaTdIWvoBzwl5/Q2W2YMlhwr2tAqWiOCLeBmvVU2pDLl+psSUNyv4xCwNh9xmCTz0v1s3VZYNlIxr/2JbBYTDyi2Hp8Vzj8xxaA/bESVPIgkpcDDwCu3o50syVTmWTiucU6sCGXV/9cdW//QOMYAeiPTVuK9e8E4WU5I9kN/TXKavkvMSPbxUejM4+FOJf99GEarfwvzrHsxZA/YfV2tCO20R+oUB/l1PA1+MXGla3dkPNp/4elpZY4TD6/NgU4/w/kB2i9QkIpJte98HK8CD1o1cBC1PCnrgAB/YgJLpn63j1Jpve+MgercBCjM2x8B1DbKZ+ghGlEnLqMzcLQ2pL6eNYHjsx2neMd6KjuPu2vZs1s36My1qkpZb//5Xatp/HItlzdW6WyBpn3YPMtEbwc8OtZf+jc/i3t/EdRKLGEgyCVQ6EuhSxF1ykP3ChDKfKzalxbsKFeZqZA95YfDOZvgD+tllPhWRRZt0X2A3CGQPVocsV8CXPq3op/HEu7UOPv6VMTgcRS+Ysl661ElLmgXGiNbl8VAu+gI8a4XBy8mqOCkZckNgCEqCtOhTyQd/h1IPFhJ5R3JLiwFe9QEpxXRfS2O7Kc5k1wio3ZEXVH8kGbNXXJjZjf2uwSc3UiHuHehKDRFWNUvd1uCDMQJJabznWq4pC7IroB2LOWsa6w0a7E6brZDVmcGYVXRM4+6GtTTCy6Dd9GrGwSjyWHZXmJDvz9ock2cgCbx5venaRmwS1hSoxoghzLx5Jy0ElEtvcEzGVLJQV34s7LDkNf0Gc56vjYkAdMGCJCqa2gtQzWUimoO0vWWYtiYw/AL20eHES3ZRZDxn3S4t0vCFpvxxS+3DS8wsj4r1apWOkmAcVwxtjNe2oWVfinOdZQVxdsbIryigQgIV+DTjgPm7kHLM4jnaLDHD+Yh42PKXAle0eWnO95ZETycnLH5OFk+J7/fX8U6lZ1JJEIMzqKe1hc7R8c9nAM+GOpssABxovrUpDkXQ2eZVyduUl+F9MpDKkP4wS/Rx3xOd7iW5QaoTRlqWN9gCeYFE/ZmMYaP0bpH9g8h1+W96AJn6cc14kfjuwkIaCLm9aY8rt2mu6gLGk9olqETXUz4dMBkstSyLy4np3FubTU3zFsptRD3KlNEkDI9AVqI09GpN6m3zE4VcDX5oVZeo68KCO28NDc6/GlBnSvE2dNKek7fmOr0QgjsEDgZGcojOtn7pbKnf8tL39A3ZfxFBtBjgeHUXrs+WE6hVmg2hvtLbPTdcDPvzwRAMgZaZ1tmRmHCgu1ZnGpvsg+ULX55fddRam4/TfMbvALFbT+SgMPtKTh6vX9DzkNWLZ37yLtzc6KwlNgRitwDNG5U6G5tduXKC4GMiAyGXZU78ugPXveWmHNMeDooxErLdg5pomwneS6UIB3CjLP/iudjLDnOHNqp6Z5VI1qA3zKL8+rxh+XnF9xRvjCpcqWlmSoita4zt8zexXaJTucWaqw+FfH0foP8xK9FKl8/rbr7ft30FocujrwQUln/rnm2ZmE6xOwQKM6mygv0CYsNoRynD8Dd/swJMm6Z45cIlFv3W66uar0+RTo8Y9xxlPr7e6u7bh/yqQJwD1u6gowUnOulmdmeH0nJSx0uARW1aKmwLCtMFgcPYOzCDh2/PC+MXbIF9CZH9q8KbyCQp5m1ifRfL3zr8UmIbYPFfZiS//4at+PxcHf0nFiR1i+3DeqrumcqmQ+9EopTRvf0paJPcI2Em8fVmiet/ARmCzeM2l5liKhAcyBtUnoTMviVYrzVSEt7ZLk2fzNlXjyzldmwc+Q0azA6y3ehm1wsojIijGLMzgzKP5WiY3FsyFEne3Bqjr7kFMOmCX18Qyae7a4FOMDk/e/QFZvfVEz1AcUcB04Vpz2ROM8Q3o37V8Lx+s4XuZF4jANo8VNETLRxOkljCi9r40klYvFm/G4No/SshyiDULfaiqyYVSj4892lFDQK7DadFWQKJb8wsHyzlThlGh1HSRjS3BBuXxB215klxIUjQhONE1bWZetKjkKCRGNOvFKSfRfSLuOP4yqcYee/0c8fz0xnUoDJf2t2/Bw1oDVOJ9QZqFvGE5SxGtfK8MARox8Fby6nYwcJyUWz3nT8j2PN5Sstb4dnijSdahISXGoH5gQ68DcujO7NOWiaJtC7RKF4IbtyNAq90IUBRpR+3lnwUnM2ZAS71f8vdOkGXXw5TThMyTbN9/qgv3AYXn7IVaZLok+RpKX3jPlM1ZoI/6wxy0W6he29DKQISM4rD4TF4pq2XNq5eqp4Mi+BX8xsPBov9oZXPgBcrKvscGSJaP6Rdxss+mrxM1ZEp4cPQFE/jIXVnmgvqTRcqKNe4n/hI8tWcrcCd/JVljKRYjqaz79pIeX4J3VALG/7hrrH+kToKth3ZjICTNcj9yBqB7sMiai60tjs5n0RAwFFWGILfTK6hQJcbYqCeD073jdNu1L3Q8EmZ7ZSUsQSE9gNHbm1m8MlnSdvQWGEJtic9sJ1L07i1fsae2a1pHrqlNkZbaxLG8wLvLLBMOQS3QBJGOqztZk8G1Nx6uFkGOLryI2AdmYsBOBVRL6rXM+UXsUHFbQD0NYOw2ns/O8S9awgOSoyooge6tpBbpo8sWOEFueZn0CIkJd2mhkRHfiuIMsYWeMYW11NKDQnlOCugNuUNt/MqtB2Wpybi9fLTn35FT+JMmJpyKdZesAhT5+MOrWaxzLT85wGEiVjl7oUWAhaVHJI/au6hZFrNn4gF1SsfmgHGmWkhN7CEHPX2RB1KDOshM30NRnUXKe7ArojdvWRBzxku9XoWak+uH6nWdyf9qjDgSB08bTfDnvVRqYZRRkItd1JSTSN05/YlMsllZdt4L3KPrdi8ztfbExSzQi+mEOPzFKk2pBIb4EeVGxLJ2W6JzzaK/uOl694InJopUg4Db9prYkDKKEm3i9UPQV9eM0Y76bl9siJoHnjhfEXcOicak/caI4WsdP5KNxkTK1A48AxI67tAcQ4UFnQWbV/eKKaM5tcAvokmV5u1JqDLMc+3YKuJIwKdWBYXnz4GMVlr5BvLX9ZrljxTCRCDz9rq9UA+Q0v+Z7KoSYH50BPEmR5XFyd7mHl9aIwJXoOfgL39yQG+a03jMY+4oqZ25s6l4TGnf9zUQQluwNj7oOqn3oRK3UMJf7XyJqvxTFkWAqyno8nc40ee6KmbxXiiEMiOW4lnh7fV/lqwxRvQhmccR2IyhQp1XlWey5lNZKMTNIiEP6NR5vghupJXmkoX2yZ9FnOOBUPVsRMQA3PVV1k5kD9UaRQTkwDdyNMwnqUuG8Zt4EvEj5QERXtGJ7Ric4n29NLqRqfbuAGIJLfKCs7S5FyGKrbgySNlnn3PacpncVgbCvH9Yz7ZjWAX4z2onDsm7PRJ6Scp/OZqHAVPWDsxXK4w8vhUEYkROVKMQBfhTleQup8f+Z1RDAuC+5UrJATPJYkDVeq4pnYJRH4g2W8bQ1NJCX1pjVEOftT4j0CL0gETEveWVbWENQYWnBa/MpCEySJhQRAbiIDEPu7AC7gS+NVEEK7UK+B+DONIY3a3f1UGOcIkTySVq00FW9PDvd24JAwyh7uLVnArb91Yk6pxGRLzKp7NmPKuXj4MvznkRmn7POH3Eep2OkDBW3Umx8XJNG0VFMedN4mZu1dw52R8Lx40XtQG/Qk5imBRaxwZNXGPLqyYrdkrjakSpZZC6aWv4kLiyx7g7NtSOBO+c6Ud1hT35k0iG8AQ9KIC80+4lJZ0nWIWteWAaMM7eiwmdcPiq0/b5zv0Y7SxZOpP8tfzv613ak/wYez1TaiT6P7UhRjZ6RJJvv40JrAYsMmoK0g6XfWxoMOBR/oMIhSbmH0hQ757o9Lz5ALkhqrcnZq3hgIeD35C/gIgUD4bMsi/WezgUjaoQoPnWVRMGc5QzRER8geIu4n+eTuSRAtSy6geFoC/AiPxK79dGoub1uR0M9bAMCzqfnbJMh2mPPIIB/cDCndNTZviwM5cOaqvUR7NuqV8b/KeC0Wla2JtEcAnlhGVCbdvclgGw+P1Ea5xg7qzhIj215+DVV9cmNSxnchg+C67wHj4FdAyOo+4d0IJX9t5lrJeV9vbiIZvNGcPHc2MqNjoD+sbQ0fgw1/oo3GDbui0w9k9sChMQ+dbhhMRRgrxEGbagq7w0o+3WpbW95b/WO2FGa3rVdLR1ta3Fvlo5ReRny2PZ3ph488gm52jVJWHLoIl4ZlJUwuSgfkOsRw/ehc2lNWxvrBuWP5oQ8c9Q/TnbQhBqalpFANnbNzUVQNRSrB44CdOT+Bvxd+f+2VfIWa+BIKexDzFquRuUfgqDN+Ztb+TH7yrLxsGxtKh0vFwyJcx0FpdPvAgBeiLs8K1asUaS7kLUgda5n1kn+shaMisyL3j0Y2W/1Wh0Jp8TFO68IYFwhRoqj26oCnOqhmU687IqgB9hg1vYpeuAZqRMXnHQ8sIn8iDuUwu78AVKRR1HYEJZA8COMv0Bxsy7Bila3L3n215cGQRwRbM8LtEISkLWdtDi0XK1QWk//iLisDYAIXC0RwHVuhZyDAua++/EEpnEYjUad3QjinOvhXOrJzrw6NJKPsbhDg7pTkwQuV73qu1aKESTxJfnQrLQT5nSKgvebnCEWptHAJ5ce4bahSWzG4Y1y0q1yBt1zWavSnsMb6prDFAzaKBr5iLkxAZPs5gZY5lnqDegYTU6tTm9yWXwQ5GsoKWq1pf0ovhHYGuueBbvi78RlsTPULZrESMEwCE0+DIyG8H8WHAqham1HRaBQWbdYu/+oEU16QrTxIg0WcZRKtrDnbDifFtyiDqfksH520SeK1YyAQZgOzKXg1mvQBEgOfLYfjlwOSBtEm99P5cZO88ESLL9hdMfPjNwfoYEMiab/dTY8b1FrLzPn5WEbIS4ykMItAXsWDUSwOJ2fTP4QjGCN6oRFRNnS2yygLktlRW1U5wiUu3EQX8uyuAcr0RpWfgLhw86M8C4ojLXrTlVkLhfaPLKZFnivPkIFKgxy6yL2Z2ND3SRwFffRQu7wUQHFR1R3m/0sBC3qDVoxInHezN6dcQjo4Bu1+wMblms3Ssc1gm6UM+83elx1/Y/Wau2q4a1DWrGhMVih8e4WH2iILd9z42XpI2KKsjjgNVJsOqOX0Np/jACcAygmrmRntW/2KYox9sUOhUiEpmfwnuteyLvGm0ofAdMBYDTkD21jKaklf42ktpxUCp7lAvuEkz2436OJ1AFlHuYm2vN9FNFmYULIP4HNMM1UHDa8jXQwrR4gMTBPCuvLygGt2vQNWbYgxyM5vDlUuGgpfEG9bJqY9uOmZXVi1UsKYAC++60vLXjyzk+YsgiqAiU7FOivzaNOdv8s2A47uQaam9Cru2COkAQ0HV1a5cPtRg8KWdWljZvFp1JVmppYk4dOaYcKhiHrNZHFF8/E6Nfp68SAzo6DZ+i2Vgro98Evxd/uwVT1rUrTRdbJH+fdwAEwnsTK3Ng8qsjmpIgz8dn5JQawup74sKH2LZer58Jxh0DK9ydZFttb0wwVg9z6R3PQu8VOL1HVPuIgMcApOZY8vO9Tko8TLBUpnsS06euJSNTPFddVw5HNSS9fKj/OG98kKcDbOCwZTWRfMwyuI139OoEdr2xsmzaKYqg7NPcfpgTsEkyxypUElOT2Yuv3tVx78ReRqFd6sYqLL/DRtQxtDrOl22H9otkCzu0GegXmenw+ObNEeuYBdFH0d20KeJ9B0cBc75Dy/f10+ftbEHTY1sicGmaLU2pJVdZnTzZ41JNb2v6BwqJHG5CzdbDpv4Bnzg1ahNLg5QYzypDC4fjBJ1FIE6zdDeU1hoV6M/ni3dEAMG1Xk3qrTEr1zWVYJJA1RZnIhOzZ1rdBPrlGbXuFR1S17QvxOerqrB/YJIm+do1oEVxktK3Rqw8LV/J9y9egcX9pn3/57JxLfLh0W4jEdMhc0/jBCFgLq8Rb79TKT87oibQaZUAufv6CLsJ1Xuj6y+Bo4kJulXk8Y/FcetlO+caVgM5tghIxxxqw4wwm+Jn4kcVUWLwlPRDkbE7Ik0MVEnMp8u2wwdTwgqms/R/eGEapANPFG1lqyxfz+VGlAmn0h6YW5BRHFz7WASWbU8qptartywIHgdIWZDemYmRE1UBgOVbRCG50/2W6+lnahp5cnWffB0GwDLxRKTVDbLyi0o9glo82umgFQkQGQMFgiMax2tuXhv9K3vjYx++k7EPN9fKIZepg7rlRJeBNKmfHuCwVQW+R+r5OKPRpjSaNZd5vS3nlb0r/qFiKb9/6c808Xml+ufetToQzTyOBg9z8OCIOXXOpoWejZHtlpU9y3UOaL5yAToDVy23qK1lkG05IstApj8gvTJa4HOgucPQs5dDyRSjus9pGBI7kSF5YEucNWs6Egr/lypcqGJvSeIJcKRVghse7h2jrLhXS2hUAPG4G4jXZAh9QNURwVK9r3QcX5/tv4qnQ14//nXZ8kigfhBa4TQgaK5JBir4uDY7v7vv3uAbkHPBuMrrrO2qN3GLnd2fMP94GEOHY5LsllBjGqeXGmnxdDelpyRFSyb63+0dj/OIq5f50Gaw9AMYDVLo1PzCdx2/cjr3rXuuq44pmH2Hy2DOcy0G2FxbliyyYtHu1DLE43OdwSXA+w5YtC7NGC6r8B4hJuJVsinRxSqmLCA4ymMzMMqFN4NI51JBZuTGlSIrAmuRGHjE30VLNTTWic+HqKigIVYl4YmdYS6tgYi8oMlQ01eQnZRdVZWfKq4+nAGkC/0Qe6BW/QuC9cfSfHvvg66myAXzpiH1Z01VHqA+NxQ43+nmf4QjD+PVyWK1J1FyiI4larIcyJs72TMmIEKYt2tm3qWCFyxhSygZmht4wg4JH6F3+z4YsOZQT3UbMPdgrnJrtuySmLnNs9UBLCFXx00BhVA9cm+uT1uUh1sb1ISstrWmQacdu0Z+FP/thoKbgkpWJUtWxGsbEHpTFhTCl1KGR+9GovErDPVZyrZJAmZRaenPjBgipRdeN81M5sXO78OYiXebCaDuvyYPCJA7CGaGnupL7ksiM6bEO3rm9+qRgEKZQEgNmJsChURYOKS9Im2caPc2L1zpqgh75h8GpMjDo562yqgTmOoYuLFk+ZfOtw8XPVxkc7OeRb7BFS0vcuHbblr8do2bbRxL/7RdUG9UxzrGQFrvp9350+rXf4WpNZwjzM7f5KC1POf0aUmig1JIhEeVzniknKWTNbJL5pLFpk9AaT2FwxpqWqVxWFmeHGGLNDmelO8IE2p1tc4Tja25/D6SQZWPkqpmqI7+b3iLP/V0gJhPybhij6A9Awm9sTgmpxulIToJtp0QlhqIgqr+H6Ai4PQ52DJ29j1oRz1/V6T93uJC8ccGy8pMGYqI7UuWstEBuj1MmcSOovRkKj7gg4gKAFZ1jcqWHW7AxS+QDouF5/irVzp4ZA/lMDFqAIhbgzJ29NOeX+HsAJk0JZHygIBp/YlA43EEFi/PqheJc3y56n83L1Vl4iWANz5TP0OzDKNzVIwgk6ziJimHKffTXl/6ONnFUgADuQNTy0Pftz1Q3AZ718gOePtXPKBj562f8iLafCTxgWROLIH7UXMLftEjLGvJK6T3bsuvFjaeAUR8NfLEJpkg6oRiXm4dkEs05pWtSs/IipJDdYsQrDbi0AWdvTu07YB5wx0gPWJ949smOIRGSNbrhcxINg+HDPBdW28h+O3Lirk5f23QTx0vqv06DwpQ3NMYHaNlCQWQbtIKUKI3do9Sqv2ocSuakT2JAuTS9FfxuaCz7l1VGK2FqYavsxFFXvbtcr0rocCvl+QO4o2huXSs7I3TAlzicJ+sYu9e4dldoCXQmTQFvCEyohMO+qfZ06UKaGOl+3AwofUhqHrx7Nu/GMSBAirnsAc8LXvUTsy0THMeMc5CR1YALeYoPZ8cvrgkVaWVHDsBzF4gHtmAt7k59hwyEAj4gO0IPJs9cXxRxz8RwiFHlOsyiGJzDvhMnC186LwDeHsOLlpFGUf1JsPXIGOhKFM5tViTDfqJipvBQ0t6oZRy0Vt0ujdEcqkcR/220DgsSRKbw+x03A+OdSttzykICezTHR+Ij6hepnChKLn7MYnxE0VJ4XIJ5MwLZ201CD6S8qBYakPsE8zCS1QbXmjAU5yOkxW5pBAxg1DMlnhhncwGjJLlldQsU3FHts9PmLaMV9oqiJ0LkCRbhCEY84jTT20Q21/ryrQBqhlvRqjcfVh7tUqSQaEaIY+1haOWiPoSm2n2xp8Tx0YHK065nGD48QCTNGQv8eiLER+Du6jrpl+fgPfhZ0FE5FH3+D2uo9yevh4jUTpNAtCLfKp0PcGY/tZ9Bb/OVZY/IXk49r6ucTdRHEbApZYNqwgM/z/45+FfIYYzjrHcpN0gH8PBB7fXnOtSfgNKJBft3L99JoE9gW+S0sxyzlDa97SiKridpIRzQThG7302cvM5ElPOG/2J7aZMm9TQcvWlYGgx4jnU3CGPkBxDdEK7DJaKEgfol6wQvLr1CNCDBmkHNWig16HkNwOojjp97Bg7MYp2gGECSb7CYdVXpnEkqVwuhVBTMcGQSDDuRUDhN56WdzwvoHZpG90WtLnF+AvhfkDb51ta85vyIrgvP1Nld6wGDg5EmO7k8EkJK2A9347SDL0w+ysSO7XFbDJmNFWcOcnD9YT2XBkz/Gl5I4masIMpRuRtX54Sb0R1dpR95IEz+PgubNp5t/4t7j9B754f4kJ7GzyNUcD0QGn6eAz+yd4/SUWCXJN8SgfF+Fj9XFFdfV4sEU7HWaUEQVn3HoLZ8Bm9AeBwvKZA7iCgc4pqDrx4Up+tmyPyJnjJCVYqzjcW2v/QXYQXc7ERmP89LobecUuveTGkMZBRo1Rr95O3rOtpkvUsyeg9l8CymKTHJj/XE+VilP2J2SIh73ZUIArWTxAWkt5nCdJhL8CuhMLsyiKp2/XbgUTyGQQSDQZtz0Bnn/b9lQyt6zTxR2WXoeobHTTeiWPBPnT9acWXNL8vhhmHQLbeXNAtwX8tFU+HNZFMgzUg9n/VTF9FSr240+xDu2DasoPA01m2vjZISUxvB/ykXjliadSILXgIykqC2uFSPWZd4qJ8ZXtamno19zS9JY54kIt1HEfG0BgxE+UjVnj/mRP3IbyHs38aeOGX3nOLCvrT/sEEP9NY28tT1xwhmD0aATF5Zr4XJFTESr82Mw9ABoDiTWhqg1AiV3t3qj6ixY0TeFSxANBmX3mCCwCAHHCteDqKQOj0lyH01uzjcdNlvzsMBsadr4u+mEEE+TXiM21orb12MipYEk8D+52TC30+LnMV02L2ikrmKr41DR5orfYFDOuzpQ1B2o//y8nmp5oEJrAjZ9ZZqqv+43d27p0h5pqY6lirQA1S0nR33j4uGmhdCnIwkKqYeilSM11h43C/HvYmuVy5n5FwwppTlSlT+RnqhKUY9zIDQo6tzH/xLtL2kEtLQKF3bqfqro1PJHLEujQo/fwjquaKpOxevbMVarEq15Vbg8wz38GlGq7JASoyYKbJ8TbXTW9Ptq2JLGKQ/ZH0F5dAzTJ47eU2QoUR2t33ssylydg+sT22ZgbFNrSk6Cffzy2xHOan0W418HefmocbnIjF0e9Uc5/vFsfM+5MazylrFR71+vKrxoI6Ef+uD0DV7k0AwpQxG6tyghCnmvAUkvSVdOSOj6KD4xWHr5gQRxp6g22rC6bhPIt1sta9vzfNUDOWxplpYqgzoPihbmvWByP5ObM9TZPxtGILUvmVXJ1IZ1GZaXY6sEGd7POhbLIJ8sikoWO5CSvDc9ljY2Re8PnIujBHs5EBOG65UQ/8dY8dldGGt4YnSnw5GYSpDy6eVKYsxe8OX0HLjUeFwNTZVI6By+b9myvCQfAqZkKzO6+2kbj/d2EPCGDYsNQzdpJ7uNBaHAjBlAF17C7sQcM2q3WHPtHhklcuORJ+JqJhOrFK+vgG1XMjbc+42v3pZRw9IXymWIFWMov+EW8PLcaZ9lwasBBI0cDrIfiVFuKgaD8n1rbLdLKAyH0WBcleldHJ4gcocjXfuHWCTJ4Bp9mW0lu9XpbpubfDouCMt6Kzj4HcpVFr5akcs9b7vFwPTQWSs50FZzdrlzlQbn7QOPzls1dfx7AQZVXXpGx5tZOuJq0b36c2P68sxiyq4txVeojuTL6pLCWwLEVbHDKCLa1YdfX2M6EJhCVw1Hv7NsxeWhmKrpiGfRPjCIKOo9V9c03mxx2KZagT9dsumc0gX27zINqPVh1IW7LC5GZPsjlHF/CDUoHSvlfcJqz6hpL45UGe/NPy/Ys0NPi3t8ZRDXFSu40ESvQTsNL+PyYQ/teH7JHE8RStUBtIFInXxNSKbXW3OOiM6JciHZkL7cEW0jYgGr2Flc1updCHoJotTJA4aMupLEWHrgTk/4AI/x4Jp6/ViroxYz0bUyoZiKCFWMUsBekRl9wD8+Av0B1XNSAj27uZnTsPoQQqvDYt3d3eaQQC0Jca28TFj+6/LJASdumqwDcZEHuMQ4DajKsXHkGNBKLmvYC4Gsk0yumXVQ2AtRPLTs0xRl/Q4DRUtvzyny9q9/fRJSeHOAwWIOhoC/nNa5soV5CX+8+lySRzgDInGAxbRxsMk5QPVWLCiQ8bPVxCSiJ8vzlW+DfxgE3M1JxEcr4syPqJ2em0sWZDqIAfhgpKb1uEVD17Tg1+rR3TuZhzU1YKJ2BP/3Gr4xO8m79UBSTW8N3pnK916zUf2UGYDdso3bJ3ddY/pnEP0AnsmcFNilHrwgKpvnGuiPjLWGYnOPaic3ufD2dbrJORAasxBDWcdjAyaXgIQPJNYvBVz2nZSXNQMc+zpoMFcaJRWgZpdTcJjCMKemM+ER8G6OZz8id0RdathuvooP/H8k2rGYwUb8qa2UwBKUqc+6aStZfrv19KzSKsX0xg3JoPd4LVG8OxvJu/ajFKi0qLcZtinPfEGGHzA0EbBaeLtEtiBbfWiq5fD264nMNQh26Cr1MgiV+0q66PC0hZeWjWHqPo0M2P0p3iMbglkqEWgZaXFavc2OY++WdPoUz0jXuw4cC70QkWvbKGzEwgYx+Bh/RYe6Hhyh86OynNU+M40dct1rHIZM5KEr0L+WFbCobgZh9xvQSYWbiYBjz6RMIzqCRLcwJhF0R3LDmj48BtzOG+KWqjGinBHurNARmHaj4HjzcCBOra4rVOKl6FGZVEU2nkmGTJT1LQt65tyqay+Ur/PxPjOi4x73jdbe1/UAVtF4IPLlRZEp60/L3GNxjTgmBfQ0kHskwEDQNxvI8b6Wxdf8x5o8OpCYjd6eM5LZIOHPzbkCDgzM6LuDwAcrbfaWMVzow4VSMPpPAhkI4/fE07KPFItXFLnfAvSUYwLFheJHcUTwPrTycTWKjg0wR4D6vzcFOlu1NFmQhODarChC0Z1Jr4H3Yn4ynnm1NEv3btoBbJAikjp31H+8fz1099/romIPxyON+VDeANcvZMG0jGjaLsCy6JvZyLfJIjVYkWfBbOxhdQuVn7o4oBSSW/6fPovw6opm3AJAZJ2TKGOpql/evpF3cXNL4ZDKGTVwuXPxSqz+Rd6niXu1Y58aqiTmZu8+g5lOwD43QZKzRtnC4qWVKeeCuQk8MP1PDm0WSMGCdij3HgaPxR+uW3npZu1jIBLo4Fs66esFqU/MHhdm92uHw7anReyxK4iASjhlC+r1/yU2y/y96AbqFAUfQHvbn9SLP/BALjjsORd6T29ldMUb99uSEdFUzeGLh2hSP/Vxnr8fHRqwRlJ1ED8lZHOB7uUK9Gpn4XMMiD8gHf1qycVRTDMwRkBpACMHxz4Gjjj6R7QbC/5TxVBChicrrLfH/y06fbBRp4TzFjsCQAS+H565qCi8H2e5NOA0PIxs3W0pImrpkcGm9L5CqDoVyKA4nYDC405zdT97ZQgidc3XkkxwM76XR/gv6+f6PcaDtIIruf1OelODFd+12YL9WfCa69E7iyVLES9ffcBbzIRqe72q5hV6waRNbmuv9U7diYRtLbuY2316HdfV9q8aRVHFDEs22V0sgAc9k4464r9opeE/YTT8k3e/XH5bnbxII37HHnirb8yNvnAZ6J4wbhIHGBVCDGdxtVfCnOELQkjDe73tlq1iJ+gZdkruLhjTutSKiUx/r3Cva6ra3Ea2W+w8fu+g0natLGz7DpvHk5cK32pPMs8Xh2T+b/WFSjEqHygh/h0FBpWpNf1ZrHOFi60x232O7ZvopCWxtzfgD6LKpVYBWwSl5DPbBeHQXr0+ELIg8Qn4uJJ8A1Z44vhdykdj1z1FvYhi83dlnmyDVM5gePMm9RUy/LSo9q9t0bYjmUR439tyJps/rz/b64rPzUOUGXlWhZRnRBlrV7IT8cED5XwiOgUW07MNCvIZZjGSQtmStJBt1DMVi2dEccRqpxmvu7liuSf2WCFEvnhfnzcKLcadAsoPf0oBzGalmCx0PuRQgdnsXPMf3Aat8T5wjk08tH2TpYs7MdA9L9rmnCZuu6L5EUeWF7qDzF7ZcfPow1D19xaaGXNFfWLWxwDpcR4t+7kw0fp6fy8024G30UJo5tujf4odYdNF7Lkzl1d49U8p90JnOUwNq4uUFJUoIRj4EyYTQF/8eHIv3btaWzRJsB6NR7/5vahX7y8s/ogi+XKicA6PhOEq1iv5vp5YY2kyTP7Uu72ZqjQRfTW1jX/9GwhejKVLDNDXbJHSpidZqVBJEGMjcXpc8UsdC0D2OH/w8ucs91u3UguMZ9HLPlm0317IQoLu+3gvVn6jKK5SIXqf0FK28glMk7Du0FdBhC5qys5p1oc+pKU1lcEH0MRqJxFWebiz3OVL5k7eMrkQ5zg7M+cB6aE5x+cgJ2vf6ZWuj/fJYeOSXmdIHdAIVLX0ta8/JcqwDAONkgTb39YHvnsBWORarW+bd3zd1knp85pJfDJmfirSpN/C9kvgLME6hvWsPdgRyTD5cA2kc5iOR3gDyyJBKvdJ74ShGvvJy0wdkXoeVkPVKW+yibZyLj1ybDVeHpFex2Gq4RC+Lv0zS5Ywk//CHWx0wGawFw1D/d/jGyceQEtff89YBShJq0vh0Mm5un3tD9Oe6FuemabKWZ2wUf+LGu9ERqgGA6G66OlkKX+oiq6qCZ+KSzV1nlIxEkCVx6OsTFBWnqOwjzHWXXFkESrsEUixGOpz8qDbNX5Bkl//gO7iCZAK4CI4MwBFY/9zhubdugxBUfvtPc2zVXyNb8IKE48OXe2cKIKv+8VNS5+4DYM2yF6Uv9m6qiIkAU7ntJ+jGe+BmJlcqUaanpy6NQ6d+ZdT/93+qf2seyy8E+PA/VVuu97+bKbW8bOOw90s3RaJnUzV/pz4IJoTUCVY4OGUvlPO+hxGTvUc9nsyxClIlr2Xv6e8jIE6qtW4j8EWMLSJt+6SHWhG+x+juOm5/Sw+RJvnXbWkgw+nHmruJIuKJYc+flTJOUcG+T2vuWqKut5to43fQx/SXHUionCb5KsZCrCW9RvdQicG5FZSyYpD4vMfPk8Ye+k+9EhH3qmTkDted54+s+BpV/ayfy45uZrbwMJ7/LTJnLJCgQRHESIxI5rFDSi2rGMX0RumZ7EcYnDjTcIDB1+upHUGeYYNOeH9h8uLs0xUU86h8AqZ9x0WEjywzxF/ph6b/6354gvF0KDMyAUuriq1vDYNSpbfWa6/4e2P/GoH0gH2w1/NoOwYZEzag/7p8YWa8l/DMRVfE1vcceLqq0aW2TVpSSFUb+PqSDrRnwANkY73ec29hCl2DEO1dGXsNbhr4zu+EsAo59BxsxDZonkq3NEw6Ux/VTGKHQ86iCQYyQMZQaTEp7g1vs7xxmt27sKmd+1k8cXr8q5EGSoX1aIoLTE1ldBdRKJENCzGlaqA2WyaSU0YmCiP+/5vuqAe1xlp/qFtmyvT1AVYE/Dt0U5j1SOow/xL30MN4nVZ/ymr4GDhyoqKgyMsK7Wg6eVn9yL0qifZVpME1NL3jK2OcyWsDrTtehAOR2o1akw1EspcgPhIJqf/l8yrKYo6Oyuegm8RxnCJDPwamCeA2JRdkbrXu2Qsy0Apf3C+8xooHx6P49JKLz2x6BV34v04HDJA2FfNdawYcTz20csTszYxUmbQazrKjmqwXGdESJdj4fmmSgKCCshZRfW30lKk8OTTx2enciSuson1qWZH8sIGqW5E+tauZ5tTVu3NAFfkfxVvzT2QPC8hxqxkFeGCMSDbWUM57fod1zOire0iy3JdfnswpCIWhvIPKc3s0aUCdmRn3Q/7eIrPRTqyq30HIKwDZtekk0ch717cjJBVB9uQyRePbcby6g6ONhDYQph1JBHdwi1Ew/rA/Cfrw2Wkijxu0kJgAchXDkoBL0i/IbePgi7ICX4UObfoG0VI1gC2fChr3OUmpg9HBxPz9nKh7nKc6HWmGn9HYstsTg9pZfeXUvtrmkbYLuTeV7gcZ2enYT1ZqOiAe+QTXgUZgdceEdUEXAOJkYt2qh9rmqdkjZCp96x0k0rbZBWiZt0VU+H3gXj1rcKvWhkdAbO1BLxt6JvdhHrLjBonamPitRqsRh6Q8XkfxIq0dPB7R8T6EClrmZrtDjNsw7/+8ZAMQSsihvuG0A0DbPsBTzkI1xbJ9J3+WmfIpHytjZkD8b1L18+LpLYsWMnvEgodci5fBlkT3TW42YXN3MknP/Z2M0Si2rEirYT21ooI6lHNAeDr+a7BoqV5+A5DP14SWvQSTOhiFGt3rlQ2Cyguu6IvY7L/wvChoVgywTu7m5dzQJ1SMD4sLLpt76Jln4wfE2cw/AvzjU81rUrU+Ia68Y9etfbBRLuMQLHIePAIsVyvXSThQrr7E54IgH0OCPbxbnCCRIex2C8nLk/B0Et3NSfRy7AQS3MVSOUb+wpBSYG2sT4sXqt2E/MA/9yoW+zRF9UajnhHFmYxyf1q+brfQXMywjdBTXO3EEHlKGkmWwyZ4ukO9xvdQ/nKO1vf2hc0UpEviHF3pGtxXcz0I84+h2ggACQx6fG6Hhgxef1cT9e/QMTL/QWGmbvq4d0RdVouovATPhX2EU/NB0INCcqMpX+eTaVIhkuPqQhT77wCRi1umPvzSeAfsMnnj25K5x2P/UhP3Z/1doQqrPLzmCGSlNic16Rw1907rQt1wOOH4fqeKzDPcHgRxpQOjMBNh+RJd7zbNLtdW+YRgx6dTxDMQh3mDTiT7dLsv1wmx7MVEMBTbbPKT/YkkieIAi32mD1FrlHCNY/85XZkyq2k3TpA4vxroR89l/fgaR4c0l3v7kdycReYqzrwozsRuEbNI5mHT0cRZ24rTqds30uWL6N4ImARCKAcV8t+7ZRmuvSTa//SvXJY0oY/91miZGjnn8Lq7AdCnPLSzo1+1vbU9FiWSK/uYpTojPerYpIXShqVvo+Wzysmbv42A4L4K1g7nHv3xmXmaajxYVE+LD2VNTbSlg4H5SmTZomwj20aSf236teNhy2btnoMMwP+CumjbDJJhbzoxil9ZccOOV9BXWFn9w4SEvrX1k1Y5FpcFVqtXQ55GaMxjG008sk+efScKo5Yu4j6JaI9RNoDd/o/h1vlQCZXFVKpZGNAGlCAw1UW3nKBJ/fmQ7VVr4CtVCGk/wgQTJg6gfim1CDTzBkk6fXh7j2O+AJVXOd6q90ro36h+YBsplNU8nXmA28Hq/f5m078vUZibo+xNT2AwILvUxNh+OJFPiJs9Qv2jBPAjAchz0473KozyCH+FPbylxKWwZGwBwmhIdp+yvvzoDV7oT7b11wMmbDIGtV6J8JdXax1DNRZPm5bx/B4WViSi94eE1m03spcPSsAGdEPeV3ekRSZRPADYg3oNox/dLbrL1KuVJA/i3ACRNWTzxSIrkZ6JAL3/SkgNsHr0GPgDZRou3nIyBwTPg4pyWolVp3e5i2Q4d5/+vzj12Q3jEJVGsc3FGU4OkRtW4FEjQxj7lXZXp0Mepzd8eP+RalILzbxtVRcx80UA4weuqdJXezCZeBMlYNNrmPL9B0Q9a9gW852IRJmluiJ/0n0Y0+eJMNsr7xCykCFtQSVCvt+UKedxlTDejQbTamqQN0c/BfrBZN/L71tQbDH2ZgWQPENroBDvTBCO94J+LImjgthZkQRnlc/igg5vyHh2RpZB4Yp0aN1b5mNS/Ah0LWE3DWcCYpTEF2psvJ+LjgYty4QfDA6rYeviOdIuTBJC9dpnZBJSiUAtS1ueCSpG3c26j2XwyQbQa3DUJ5+hKN5HLHzdaFJscxMO0fykfuc9mOJYdWejtLw5E24aPAe9PABB8erSyKvjKadY+pWwJX/mxwPUhND2y/OneSiVC2B1yiOd3eTFGOAu8maahqhORNMCd0G4yfPk6YVwUycR8JZHGnN80OC0DU30529HzzlYX0ES1vBLniG/jRxvmz/8UyVToRahS2g6fcqCKYKK9XE8By8lVZIwRyiQ3TqjG60bDpyeG4dQpA9cKb6Ot7j8EMMsSNIuc5kLiamWEyEQvHfvEScJUA6JPjwFidAZiV7Jdv9wB/O4nfSnd956G6t4cvz3C4PaifC0ar8KuxyA/KT+q+BYUQa++qlQ+Pa7XTFACPnLqvG2Dxk46GZSifPMQPz0kZ3iB23ksBT09ZkeIuZEOMT3xxqGc6a/OYdkI/3FNiavlxtg9fM7Pqvfu6k+CzduFWTivekIP0C8uxUZ24uRgt+6Z8V2u/v84j9ksD3V7TM3IATe8YhdtmpyCqcR7ipoo1DBDVLZyPftONTLajAnZf7kDU76MYtqDf+5FZjxjPoit/18qt4ZOMmDPgGBPFUvW94zqU4I30puMeBz0qOZFZhAGwPRKMk9uUxzUYbxpOw3KBNjJtoe/Usv8aw2NuZvGUeuSO9dZN+zlySZnfviE88wRIiYDSKiuRABQ3Q600gI+lcwh0HV1CMhPIPNRAPyoeG8YtEpJTtsKoHI2yCGgiaHbMZWDjL9ll+YtGzbWgGS7kZdoPKC1+O6YehNgQSFh++Lh4NI8Q5fbMLv9UjVFFDTgTArZyg2nhFdhOIPQIfkIQqJD6mAiZ8yOYcw8Y/FongoBmXRCmew4rsfZygQ3I/gQ453BiSJ2nrw3JAfpZXE69GrwC2WWw9UOQmCxYZLyEJJlP2ljzaRuEfTsGTTn4LVJfOeVI4CfLhHIl9gqwQn1dIWg64fWKxYLFrLkVTt1n3larq7XtnaNGkgRF6EWIQl6rbyb9lW4a9MjYjzAgUnpec/lbMb6yDRVMp4KEhk6pQcTNAAAtsr3FuanpzOprPFGNt8Ra0ktNF3cNrQQ85aF/hIqDdhjZqyTacxzvy09E8E0clDv61yfANLalBq3UHendoRPoVVlf9/4IwIi49OoasSP0zKiB8slu8n/PPvZ3hQ79g6i6B4mc4CVuyrswr3bK4H+Jm94Dg0ytajcjZ46Vo2abVzPZGNmbsIWlw2hXUugtZCSg2sd6hS5j1d7pP6KCBzH/sYjy4innOZreFyVKXUgq/I9UiL6IiVHvukCX4Ki1suPKmzTOFS6aukzJIdyLe6WNEXPQ9RteYCl9mG2BfK2+8MSPgYMs5Nh40cTJphPs36YE94u+S+m9lb9OeJ9knuJu5iXQMUMVD2eNpt3P84+lloUNd+XHkegvVlzjjKsLNGFLw0FU4+w3ToP4GPHH1lawGYpGz5sTTrDXqKM+7yidLQpZj2edw/w9JQc47vt1FnpWF4cm1zKZrXUYpBaApg2STFXgwEImefDXUs8P7l4OZgk4OZLdQ5QIYNAlgWF142VWGo3EOiynMWby/KQKmJ0HGxLxLmPVdEQZU8uFtELrnO0chEkmZ/hjVrJQEppHOyVLU0hBkqplhP4xha27KQsy31le8u06RXfHB+PnDVK6boxkilkF5Qizenqnq/OztMmVGNFG6bm3oNcLFP1WCdoeXtLPfrSAhTIAAHf1u7ASr+tMGIeU53WXVD8qQPXiY4Q5r9FcfsSwOuno5wSRNhh28tt7S/nC9ZZZ8ywVHGx7xCzyqjfTt61+P8WLTgIQU5nM88S618ULFnm9NvJ173ieFZAjD1UMZ+5w4BF5vhn1+yTHGK3QBkw10xYKXJHGedxqucZMhAN3bI4cqzMuDJu+3byBoVWR2rBJeaffbJCHnC/or4ExkmPwc9qWwjxIyOG//eCesnlmZLsAPdbr/8fJkg1Afi6qu9917RgnImM7ZRkBS5KSl2YW8f/fzyQFHMmVVZdIJldwvzkWyvKUUyQSXt8ltxzBP+ZgCqJ3vWEupwN0GvOmB8fA+/YpGR7ATQO55Fv+AZlLAYait6xfcVlUessRCd1Z8EK2NMPSxHaKVRKO5/hvgEbZSz2ME9gOc65YNJAS5bWtLhA59H1vRd8IzxUKjI2nizn0+Q5HcbHcnjkhC+JONgdGTw7kWQYnBFiYFMnn+mSeRUgBiwO9YEXbokAQPS04i35n6kOVeaGMhWkEHZGntrZRG4ZuvVYmETzTtWADDtTvIwDDkAYNkyqQp5PWD+4Kgmvdm0Sd1DCwb1fP8BZHMfe6wBhTK7tgmgk8GQEG6FwCfljAAAA==";

  function bn(n) { return String(n).replace(/\d/g, function (d) { return BNUM[+d]; }); }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function fmtDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || "");
    return m ? bn(m[3]) + " " + MONTHS[+m[2] - 1] + " " + bn(m[1]) : "";
  }
  function ordinal(n) {
    n = parseInt(n, 10) || 0;
    if (n <= 0) return "";
    var s = bn(n);
    if (n === 1) return s + "ম";
    if (n === 2 || n === 3) return s + "য়";
    if (n === 4) return s + "র্থ";
    if (n === 6) return s + "ষ্ঠ";
    if (n <= 10) return s + "ম";
    return s + "তম";
  }
  function todayISO() { return new Date().toISOString().slice(0, 10); }
  function toast(msg) { if (typeof showToast === "function") showToast(msg); else console.log(msg); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------- থিম ---------- */
  var THEMES = {
    red:   { name: "সাইট ক্রিমসন", top: "#9E1B32", bot: "#5A0F1C", glow: "rgba(251,247,242,.10)", dot: "rgba(201,162,91,.20)", chip: "#9E1B32" },
    ink:   { name: "সাইট ডার্ক",   top: "#33261f", bot: "#1B1512", glow: "rgba(201,162,91,.10)", dot: "rgba(201,162,91,.16)", chip: "#33261f" },
    green: { name: "সেইজ সবুজ",    top: "#3F7A5D", bot: "#1d3b2c", glow: "rgba(251,247,242,.10)", dot: "rgba(201,162,91,.18)", chip: "#3F7A5D" },
    amber: { name: "অ্যাম্বার",     top: "#B9722E", bot: "#5e3510", glow: "rgba(251,247,242,.10)", dot: "rgba(251,247,242,.16)", chip: "#B9722E" }
  };
  var GOLD = "#C9A25B", IVORY = "#FBF7F2"; /* ওয়েবসাইটের gold ও cream */

  /* ---------- ছবির মাপ ও ফন্ট ---------- */
  var RATIOS = {
    "19x9": [19, 9, "১৯:৯ ওয়াইড (ডিফল্ট)"], "16x9": [16, 9, "১৬:৯ ওয়াইড"], "3x2": [3, 2, "৩:২"],
    "4x3": [4, 3, "৪:৩"], "1x1": [1, 1, "১:১ স্কোয়ার"], "4x5": [4, 5, "৪:৫ লম্বা"]
  };
  var MIN_BANNER = 400; /* নিচের লাল অংশ অন্তত এতটা থাকতে হবে, নইলে লেখা ঢোকে না */
  function photoHeight(P) {
    var r = RATIOS[S.photoRatio] || RATIOS["19x9"];
    return Math.min(Math.round(P.w * r[1] / r[0]), P.h - MIN_BANNER);
  }
  var SIZES = {
    "1x1":  { w: 1080, h: 1080, k: 1,    label: "স্কোয়ার — ১:১ (১০৮০×১০৮০)" },
    "4x5":  { w: 1080, h: 1350, k: 1.2,  label: "ফেসবুক পোস্ট — ৪:৫ (১০৮০×১৩৫০)" },
    "3x4":  { w: 1080, h: 1440, k: 1.3,  label: "লম্বা পোস্ট — ৩:৪ (১০৮০×১৪৪০)" },
    "9x16": { w: 1080, h: 1920, k: 1.55, label: "স্টোরি / রিলস — ৯:১৬ (১০৮০×১৯২০)" }
  };
  var HEAD_BASE = 72; /* ১:১ মাপের জন্য শিরোনামের ডিফল্ট ফন্ট সাইজ (px) */
  var SWATCHES = [
    ["#FFFFFF", "সাদা"], ["#FBF7F2", "ক্রিম"], ["#E3C78F", "হালকা সোনালি"], ["#C9A25B", "সোনালি"], ["#E0A15C", "অ্যাম্বার"],
    ["#F7C6CE", "গোলাপি"], ["#9FD8B5", "হালকা সবুজ"], ["#BFDFFF", "আকাশি"], ["#FFD84A", "উজ্জ্বল হলুদ"], ["#1B1512", "গাঢ় কালো"]
  ];
  var FONTS = {
    hind:  { name: "হিন্দ শিলিগুড়ি (ডিফল্ট)", fam: "Hind Siliguri" },
    noto:  { name: "নোটো সানস বাংলা",         fam: "Noto Sans Bengali" },
    anek:  { name: "অনেক বাংলা",              fam: "Anek Bangla" },
    baloo: { name: "বালু দা ২ (গোল ধাঁচ)",    fam: "Baloo Da 2" },
    serif: { name: "নোটো সেরিফ বাংলা",        fam: "Noto Serif Bengali" }
  };
  function fontStack(key) {
    var f = (FONTS[key] || FONTS.hind).fam;
    return '"' + f + '","Hind Siliguri","Noto Sans Bengali","Noto Sans","Segoe UI",Arial,sans-serif';
  }

  /* ---------- টেমপ্লেট ---------- */
  var ORG = "ব্লাড নেটওয়ার্ক বাড়ৈখালী";
  var TEMPLATES = {
    donor: {
      label: "ডোনার ধন্যবাদ", icon: "fa-hand-holding-droplet",
      desc: "ছবির নিচে ৩টি আলাদা লাইনের শিরোনাম (নাম / রক্তের গ্রুপ / শুভেচ্ছা) — প্রতিটির রঙ ও সাইজ আলাদা করা যায়। হাসপাতালসহ বিস্তারিত ক্যাপশনে যাবে",
      fields: [
        { k: "name", l: "ডোনারের নাম", t: "text" },
        { k: "salute", l: "লিঙ্গ অনুযায়ী সম্বোধন (নামের পরে বসবে)", t: "select", o: ["ভাই", "আপু"] },
        { k: "blood", l: "রক্তের গ্রুপ (ব্যাজে দেখাবে)", t: "select", o: BLOODS },
        { k: "visits", l: "কতবার রক্ত দিয়েছেন (ঐচ্ছিক)", t: "number" },
        { k: "hospital", l: "হাসপাতাল / স্থান (শুধু ক্যাপশনে যাবে)", t: "text", span: 2 }
      ],
      defaults: { name: "মোঃ রাকিব হোসেন", salute: "ভাই", blood: "O+", hospital: "ঢাকা মেডিকেল কলেজ হাসপাতাল", visits: "" },
      lines: null
    },
    greeting: {
      label: "দিবস শুভেচ্ছা", icon: "fa-hands-holding-heart",
      desc: "আন্তর্জাতিক দিবস, উৎসব বা বিশেষ দিনের শুভেচ্ছা — ৩টি আলাদা লাইন",
      fields: [],
      defaults: {},
      lines: ["আন্তর্জাতিক স্বেচ্ছাসেবক দিবসে", "সবাইকে জানাই", "শুভেচ্ছা ও অভিনন্দন"]
    },
    custom: {
      label: "ফ্রি কাস্টম", icon: "fa-wand-magic-sparkles",
      desc: "ব্লাড ক্যাম্প, ঘোষণা বা যেকোনো সংবাদ — ছবিতে ৩টি লাইন, বিস্তারিত ক্যাপশনে",
      fields: [
        { k: "note", l: "বিস্তারিত (ঐচ্ছিক — শুধু ক্যাপশনে যাবে)", t: "textarea", span: 2 }
      ],
      defaults: { note: "স্থান: বাড়ৈখালী  |  সময়: সকাল ৯টা থেকে দুপুর ২টা" },
      lines: ["বাড়ৈখালীতে স্বেচ্ছায় রক্তদান কর্মসূচি", "আপনিও এগিয়ে আসুন", "রক্ত দিন, জীবন বাঁচান"]
    }
  };
  var COMMON_DEFAULTS = { date: todayISO(), fMid: "বিস্তারিত কমেন্টে", fRight: "ourbnb.org" };

  /* ---------- অবস্থা ---------- */
  var S = {
    tpl: "donor", size: "4x5", theme: "red", quality: 1, font: "hind", showWatermark: true, photoRatio: "19x9", textY: 0,
    head: { t: "", c: "#FFFFFF", s: 0, auto: true, idx: 0, sh: { on: true, color: "#000000", op: 75, blur: 14, x: 0, y: 4 } },
    vals: {}, photo: null, zoom: 1, fx: 0, fy: 0,
    showLogo: true, showBadges: true, showFooter: true, showBrand: true,
    caption: "", captionDirty: false, _slackX: 0, _slackY: 0
  };
  var logoImg = null;
  var records = [], labelMap = {};

  function applyTemplate(next, first) {
    var prev = first ? null : TEMPLATES[S.tpl];
    var d = Object.assign({}, COMMON_DEFAULTS, TEMPLATES[next].defaults);
    Object.keys(d).forEach(function (key) {
      var prevDef = prev ? (prev.defaults[key] != null ? prev.defaults[key] : COMMON_DEFAULTS[key]) : undefined;
      if (!(key in S.vals) || S.vals[key] === prevDef) S.vals[key] = d[key];
    });
    S.tpl = next;
  }

  /* ============================================================
     ছবি লোড
     ============================================================ */
  function loadLogo() {
    var im = new Image();
    im.onload = function () { logoImg = im; makeWatermark(); scheduleRender(); };
    im.onerror = function () { var f = new Image(); f.onload = function () { logoImg = f; makeWatermark(); scheduleRender(); }; f.src = LOGO_FALLBACK; };
    im.src = LOGO_SRC;
  }
  function shrinkToCanvas(img, maxSide) {
    var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
    var r = Math.min(1, maxSide / Math.max(w, h));
    var c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w * r)); c.height = Math.max(1, Math.round(h * r));
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    return c;
  }
  function setPhoto(canvasOrImg) {
    S.photo = canvasOrImg; S.zoom = 1; S.fx = 0; S.fy = 0;
    syncPhotoControls(); scheduleRender();
  }
  function loadFile(file) {
    if (!file) return;
    if (!/^image\//.test(file.type)) { toast("শুধু ছবির ফাইল (JPG / PNG / WebP) দিন"); return; }
    if (file.size > 25 * 1024 * 1024) { toast("ছবি ২৫ MB-এর বেশি হতে পারবে না"); return; }
    var url = URL.createObjectURL(file);
    var im = new Image();
    im.onload = function () { setPhoto(shrinkToCanvas(im, 2200)); URL.revokeObjectURL(url); };
    im.onerror = function () { URL.revokeObjectURL(url); toast("ছবিটি পড়া যায়নি — অন্য ফরম্যাটে (JPG/PNG) চেষ্টা করুন"); };
    im.src = url;
  }
  function loadRemote(url) {
    return new Promise(function (resolve) {
      var im = new Image();
      im.crossOrigin = "anonymous";
      im.onload = function () {
        try { setPhoto(shrinkToCanvas(im, 2200)); resolve(true); }
        catch (e) { resolve(false); }
      };
      im.onerror = function () { resolve(false); };
      im.src = url;
    });
  }

  /* ============================================================
     ক্যানভাস ড্রয়িং — ছোট ফাংশন
     ============================================================ */
  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.arcTo(x + w, y, x + w, y + r, r);
    c.lineTo(x + w, y + h - r); c.arcTo(x + w, y + h, x + w - r, y + h, r);
    c.lineTo(x + r, y + h); c.arcTo(x, y + h, x, y + h - r, r);
    c.lineTo(x, y + r); c.arcTo(x, y, x + r, y, r); c.closePath();
  }
  function dropPath(c, cx, cy, s) {
    c.beginPath();
    c.moveTo(cx, cy - s * 0.95);
    c.bezierCurveTo(cx + s * 0.15, cy - s * 0.6, cx + s * 0.62, cy - s * 0.1, cx + s * 0.62, cy + s * 0.22);
    c.arc(cx, cy + s * 0.22, s * 0.62, 0, Math.PI, false);
    c.bezierCurveTo(cx - s * 0.62, cy - s * 0.1, cx - s * 0.15, cy - s * 0.6, cx, cy - s * 0.95);
    c.closePath();
  }
  function heartPath(c, cx, cy, s) {
    c.beginPath();
    c.moveTo(cx, cy + s * 0.9);
    c.bezierCurveTo(cx - s * 1.6, cy - s * 0.1, cx - s * 0.7, cy - s * 1.2, cx, cy - s * 0.35);
    c.bezierCurveTo(cx + s * 0.7, cy - s * 1.2, cx + s * 1.6, cy - s * 0.1, cx, cy + s * 0.9);
    c.closePath();
  }

  /* টেক্সট মাপ-জোক: বাংলায় শব্দ ভেঙে লাইনে সাজায় */
  function wrapLines(c, text, maxW) {
    var words = String(text).split(/\s+/).filter(Boolean), lines = [], cur = "";
    words.forEach(function (w) {
      var test = cur ? cur + " " + w : w;
      if (cur && c.measureText(test).width > maxW) { lines.push(cur); cur = w; } else cur = test;
    });
    if (cur) lines.push(cur);
    return lines;
  }
  function fits(c, lines, maxW, maxLines) {
    if (lines.length > maxLines) return false;
    for (var i = 0; i < lines.length; i++) if (c.measureText(lines[i]).width > maxW) return false;
    return true;
  }
  function fitText(c, text, o) {
    var weight = o.weight || 700, maxL = o.maxLines || 1, s, l, lines;
    function tryFit(size, n) {
      c.font = weight + " " + size + "px " + FONT_B;
      lines = wrapLines(c, text, o.maxW);
      return fits(c, lines, o.maxW, n) ? { size: size, lines: lines } : null;
    }
    var r;
    /* ১) আগে এক লাইনে রাখতে ফন্ট কিছুটা ছোট করা (সর্বোচ্চ ~৩৫% পর্যন্ত) */
    var floor1 = Math.max(o.min, Math.ceil(o.size * 0.65));
    for (s = o.size; s >= floor1; s -= 2) if ((r = tryFit(s, 1))) return r;
    /* ২) না হলে লাইন ভেঙে বড় সাইজেই রাখা */
    for (l = 2; l <= maxL; l++) for (s = o.size; s >= o.min; s -= 2) if ((r = tryFit(s, l))) return r;
    /* ৩) শেষ ভরসা: আরও ছোট করে হলেও ঘরে ঢোকানো */
    for (s = o.min - 2; s >= 14; s -= 2) if ((r = tryFit(s, maxL))) return r;
    c.font = weight + " 14px " + FONT_B;
    return { size: 14, lines: wrapLines(c, text, o.maxW) };
  }
  function drawLine(c, text, cx, y, size, o) {
    c.font = (o.weight || 700) + " " + size + "px " + (o.latin ? FONT_L : FONT_B);
    c.textAlign = o.align || "center";
    c.save();
    if (o.shadow) { c.shadowColor = o.shadow; c.shadowBlur = o.blur || 0; c.shadowOffsetX = o.sx || 0; c.shadowOffsetY = o.sy == null ? 3 : o.sy; }
    c.fillStyle = o.color || "#fff";
    if (o.stroke) { c.lineWidth = size * o.stroke; c.strokeStyle = o.color || "#fff"; c.lineJoin = "round"; c.strokeText(text, cx, y); }
    c.fillText(text, cx, y);
    c.restore();
  }

  /* ---------- শিরোনাম: একটি লেখার বক্স — সাদা রঙ + অ্যাডজাস্টেবল শ্যাডো ---------- */
  function defSize() { return Math.round(HEAD_BASE * (SIZES[S.size] || SIZES["4x5"]).k); }
  function shadowRgba(sh) {
    var h = String(sh.color || "#000000").replace("#", "");
    if (h.length === 3) h = h.replace(/(.)/g, "$1$1");
    var n = parseInt(h, 16) || 0;
    return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + (clamp(+sh.op || 0, 0, 100) / 100) + ")";
  }
  /* শব্দ ধরে লাইন ভাঙা — ২/৩ লাইন হলে প্রায় সমান চওড়া করে */
  function wrapBalanced(c, text, maxW) {
    var w = text.split(/\s+/).filter(Boolean), lines = [], cur = "";
    if (!w.length) return lines;
    function meas(t) { return c.measureText(t).width; }
    w.forEach(function (x) {
      var t = cur ? cur + " " + x : x;
      if (cur && meas(t) > maxW) { lines.push(cur); cur = x; } else cur = t;
    });
    if (cur) lines.push(cur);
    var n = lines.length, best = null, a, b, p, m;
    if (n === 2) {
      for (a = 1; a < w.length; a++) { p = [w.slice(0, a).join(" "), w.slice(a).join(" ")]; m = Math.max(meas(p[0]), meas(p[1])); if (!best || m < best.m) best = { m: m, p: p }; }
    } else if (n === 3) {
      for (a = 1; a < w.length - 1; a++) for (b = a + 1; b < w.length; b++) {
        p = [w.slice(0, a).join(" "), w.slice(a, b).join(" "), w.slice(b).join(" ")];
        m = Math.max(meas(p[0]), meas(p[1]), meas(p[2])); if (!best || m < best.m) best = { m: m, p: p };
      }
    }
    return best && best.m <= maxW ? best.p : lines;
  }
  function headBlock(c, VW) {
    var H = S.head, raw = String(H.t || "").replace(/[ \t]+/g, " ").trim();
    if (!raw) return null;
    var maxW = VW - 100, size = H.s || defSize(), lines, paras = raw.split(/\s*\n\s*/).filter(Boolean);
    for (;;) {
      c.font = "700 " + size + "px " + FONT_B;
      lines = [];
      paras.forEach(function (pp) { wrapBalanced(c, pp, maxW).forEach(function (l) { lines.push(l); }); });
      var ok = lines.length <= 4 && lines.every(function (l) { return c.measureText(l).width <= maxW; });
      if (ok || size <= 16) break;
      size -= 2;
    }
    var lh = size * 1.3, sh = H.sh || {}, col = H.c || "#FFFFFF";
    return {
      gap: 0, h: lines.length * lh,
      draw: function (cc, y, cx) {
        var k = cc.getTransform ? cc.getTransform().a : 1, yy = y;  /* শ্যাডো ডিভাইস-পিক্সেলে চলে, তাই স্কেল মিলিয়ে নিই */
        lines.forEach(function (l) {
          var o = { weight: 700, color: col };
          if (sh.on) { o.shadow = shadowRgba(sh); o.blur = (+sh.blur || 0) * k; o.sx = (+sh.x || 0) * k; o.sy = (+sh.y || 0) * k; }
          drawLine(cc, l, cx, yy + size * 1.0, size, o);
          yy += lh;
        });
      }
    };
  }

  /* ============================================================
     পুরো পোস্টার আঁকা
     ============================================================ */
  function drawFallbackPhoto(c, W, ph) {
    var g = c.createLinearGradient(0, 0, W, ph);
    g.addColorStop(0, "#FBF7F2"); g.addColorStop(0.55, "#ffffff"); g.addColorStop(1, "#F3EADF");
    c.fillStyle = g; c.fillRect(0, 0, W, ph);
    [[0.12, 0.25, 220, "rgba(201,162,91,.20)"], [0.88, 0.2, 260, "rgba(158,27,50,.12)"], [0.7, 0.85, 240, "rgba(201,162,91,.18)"], [0.2, 0.8, 180, "rgba(158,27,50,.10)"]].forEach(function (b) {
      var rg = c.createRadialGradient(W * b[0], ph * b[1], 0, W * b[0], ph * b[1], b[2]);
      rg.addColorStop(0, b[3]); rg.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = rg; c.fillRect(0, 0, W, ph);
    });
    var s = Math.min(W * 0.27, ph * 0.46);
    c.save(); c.globalAlpha = 0.95;
    var dg = c.createLinearGradient(0, ph * 0.5 - s, 0, ph * 0.5 + s);
    dg.addColorStop(0, "#9E1B32"); dg.addColorStop(1, "#6E1220");
    dropPath(c, W / 2, ph * 0.5, s); c.fillStyle = dg; c.shadowColor = "rgba(179,18,31,.35)"; c.shadowBlur = 40; c.shadowOffsetY = 14; c.fill();
    c.restore();
    c.save(); c.fillStyle = "rgba(255,255,255,.92)";
    var pl = s * 0.16, pc = ph * 0.5 + s * 0.22;
    c.fillRect(W / 2 - pl / 2, pc - pl * 1.6, pl, pl * 3.2); c.fillRect(W / 2 - pl * 1.6, pc - pl / 2, pl * 3.2, pl);
    c.restore();
    c.save(); c.strokeStyle = "rgba(158,27,50,.8)"; c.lineWidth = 5; c.lineJoin = "round"; c.lineCap = "round";
    var y = ph * 0.5 + s * 0.05;
    c.beginPath(); c.moveTo(40, y); c.lineTo(W * 0.2, y); c.lineTo(W * 0.24, y - 34); c.lineTo(W * 0.28, y + 54); c.lineTo(W * 0.32, y - 80); c.lineTo(W * 0.36, y); c.lineTo(W / 2 - s * 0.7, y);
    c.moveTo(W / 2 + s * 0.7, y); c.lineTo(W * 0.66, y); c.lineTo(W * 0.7, y - 34); c.lineTo(W * 0.74, y + 54); c.lineTo(W * 0.78, y - 80); c.lineTo(W * 0.82, y); c.lineTo(W - 40, y);
    c.stroke(); c.restore();
  }
  function drawPhoto(c, W, ph) {
    c.save();
    c.beginPath(); c.rect(0, 0, W, ph); c.clip();
    var im = S.photo;
    if (im) {
      var iw = im.width, ih = im.height;
      var base = Math.max(W / iw, ph / ih), sc = base * S.zoom;
      var dw = iw * sc, dh = ih * sc;
      var sx = Math.max(0, (dw - W) / 2), sy = Math.max(0, (dh - ph) / 2);
      S._slackX = sx; S._slackY = sy;
      var x = (W - dw) / 2 + clamp(S.fx, -1, 1) * sx;
      var y = (ph - dh) / 2 + clamp(S.fy, -1, 1) * sy;
      c.fillStyle = "#fff"; c.fillRect(0, 0, W, ph);
      c.drawImage(im, x, y, dw, dh);
    } else {
      S._slackX = 0; S._slackY = 0;
      drawFallbackPhoto(c, W, ph);
    }
    var sh = c.createLinearGradient(0, ph - 120, 0, ph);
    sh.addColorStop(0, "rgba(0,0,0,0)"); sh.addColorStop(1, "rgba(60,0,8,.38)");
    c.fillStyle = sh; c.fillRect(0, ph - 120, W, 120);
    c.restore();
  }
  function drawBannerBg(c, VW, BH, th) {
    var g = c.createLinearGradient(0, 0, 0, BH);
    g.addColorStop(0, th.top); g.addColorStop(1, th.bot);
    c.fillStyle = g; c.fillRect(0, 0, VW, BH);
    var rg = c.createRadialGradient(VW / 2, BH * 0.45, 0, VW / 2, BH * 0.45, VW * 0.75);
    rg.addColorStop(0, th.glow); rg.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = rg; c.fillRect(0, 0, VW, BH);
    c.fillStyle = th.dot;
    [[0, 0, 1], [VW, 0, -1]].forEach(function (k) {
      for (var y = 14; y < 230; y += 15) for (var x = 14; x < 300; x += 15) {
        var d = Math.sqrt(x * x + y * y), r = 4.2 * (1 - d / 360);
        if (r > 0.6) { c.beginPath(); c.arc(k[0] + k[2] * x, k[1] + y + 40, r, 0, Math.PI * 2); c.fill(); }
      }
    });
    c.save(); c.strokeStyle = "rgba(255,255,255,.05)"; c.lineWidth = 44;
    c.beginPath(); c.moveTo(-40, BH * 0.78); c.bezierCurveTo(VW * 0.3, BH * 0.62, VW * 0.65, BH * 0.98, VW + 40, BH * 0.7); c.stroke();
    c.restore();
    var gl = c.createLinearGradient(0, 0, VW, 0);
    gl.addColorStop(0, "rgba(201,162,91,.1)"); gl.addColorStop(0.5, "#E3C78F"); gl.addColorStop(1, "rgba(201,162,91,.1)");
    c.save(); c.fillStyle = gl; c.fillRect(0, 0, VW, 6); c.restore();
  }
  /* লোগো থেকে সাদা ব্যাকগ্রাউন্ড সরিয়ে হালকা ওয়াটারমার্ক বানানো (একবারই) */
  var wmCanvas = null;
  function makeWatermark() {
    if (!logoImg) return;
    try {
      var n = 512, cc = document.createElement("canvas"); cc.width = cc.height = n;
      var x = cc.getContext("2d"); x.drawImage(logoImg, 0, 0, n, n);
      var d = x.getImageData(0, 0, n, n), p = d.data;
      for (var i = 0; i < p.length; i += 4) { var a = 255 - p[i + 1]; p[i] = p[i + 1] = p[i + 2] = 255; p[i + 3] = a; }
      x.putImageData(d, 0, 0); wmCanvas = cc;
    } catch (e) { wmCanvas = null; }
  }
  function drawWatermark(c, VW, BH, fh) {
    if (!wmCanvas) return;
    var top = 108, bottom = BH - fh - 22, size = Math.min(VW * 0.66, BH * 0.95), cy = (top + bottom) / 2;
    c.save();
    c.beginPath(); c.rect(0, 0, VW, BH - fh); c.clip();
    c.globalAlpha = 0.10;
    c.drawImage(wmCanvas, VW / 2 - size / 2, cy - size / 2, size, size);
    c.restore();
  }
  /* উপরে বাঁয়ে সংস্থার নাম */
  function drawBrand(c, W) {
    var txt = "Blood Network Baraikhali", fs = Math.round(W * 0.03), px = fs * 0.7, py = fs * 0.45, x = Math.round(W * 0.03), y = Math.round(W * 0.03);
    c.save();
    c.font = "700 " + fs + "px " + FONT_L;
    var tw = c.measureText(txt).width, bw = tw + px * 2 + fs * 0.9, bh = fs + py * 2;
    c.fillStyle = "rgba(158,27,50,.92)"; rr(c, x, y, bw, bh, bh / 2); c.fill();
    c.lineWidth = 2; c.strokeStyle = GOLD; rr(c, x + 1, y + 1, bw - 2, bh - 2, bh / 2); c.stroke();
    dropPath(c, x + px + fs * 0.28, y + bh / 2 + fs * 0.06, fs * 0.42); c.fillStyle = "#fff"; c.fill();
    c.fillStyle = "#fff"; c.textAlign = "left"; c.textBaseline = "alphabetic";
    c.fillText(txt, x + px + fs * 0.9, y + py + fs * 0.8);
    c.restore();
  }
  function drawLogo(c, cx, cy, r) {
    c.save();
    c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fillStyle = "#fff"; c.fill();
    c.lineWidth = 4; c.strokeStyle = GOLD; c.beginPath(); c.arc(cx, cy, r - 2, 0, Math.PI * 2); c.stroke();
    c.restore();
    c.save(); c.beginPath(); c.arc(cx, cy, r - 6, 0, Math.PI * 2); c.clip();
    if (logoImg) { var lr = (r - 6) * 1.14; c.drawImage(logoImg, cx - lr, cy - lr, lr * 2, lr * 2); }
    else { dropPath(c, cx, cy + 4, r * 0.5); c.fillStyle = "#c9202b"; c.fill(); }
    c.restore();
  }
  function drawBloodBadge(c, cx, cy, r, blood) {
    c.save(); var g = c.createLinearGradient(cx, cy - r, cx, cy + r); g.addColorStop(0, "#9E1B32"); g.addColorStop(1, "#6E1220");
    c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fillStyle = g; c.fill(); c.restore();
    c.save(); c.lineWidth = 6; c.strokeStyle = "#FBF7F2"; c.beginPath(); c.arc(cx, cy, r - 3, 0, Math.PI * 2); c.stroke(); c.restore();
    c.save(); dropPath(c, cx, cy - r * 0.3, r * 0.36); c.fillStyle = "#fff"; c.fill(); c.restore();
    drawLine(c, blood, cx, cy + r * 0.56, blood.length > 2 ? r * 0.5 : r * 0.6, { weight: 800, latin: true, color: "#fff" });
  }
  function drawVisitBadge(c, cx, cy, r, text) {
    c.save(); var g = c.createLinearGradient(cx, cy - r, cx, cy + r); g.addColorStop(0, "#E3C78F"); g.addColorStop(1, "#A9803A");
    c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fillStyle = g; c.fill(); c.restore();
    c.save(); c.lineWidth = 6; c.strokeStyle = "#FBF7F2"; c.beginPath(); c.arc(cx, cy, r - 3, 0, Math.PI * 2); c.stroke(); c.restore();
    c.font = "700 " + r * 0.62 + "px " + FONT_B;
    var sz = r * 0.62; while (c.measureText(text).width > r * 1.45 && sz > 18) { sz -= 2; c.font = "700 " + sz + "px " + FONT_B; }
    drawLine(c, text, cx, cy + sz * 0.12, sz, { weight: 700, color: "#6E1220" });
    drawLine(c, "বার রক্তদান", cx, cy + r * 0.62, r * 0.27, { weight: 600, color: "#6E1220" });
  }

  /* ---------- তৈরি শিরোনাম (১০টি) — নাম ও রক্তের গ্রুপ নিজে বসে ---------- */
  var HEADLINE_PRESETS = [
    "{b} রক্তদান করলেন {n}, প্রশংসায় মানবিক উদ্যোগ",
    "মানবতার টানে {b} রক্ত দিলেন {n}",
    "স্বেচ্ছায় {b} রক্তদান করলেন {n}",
    "রক্তদানে মানবতার দৃষ্টান্ত স্থাপন করলেন {n}",
    "জীবন বাঁচাতে {b} রক্ত দিলেন {n}",
    "{g} স্বেচ্ছায় রক্তদান, প্রশংসায় নেটিজেনরা",
    "{b} রক্তদানে এগিয়ে এলেন {n}",
    "রক্তদানের মাধ্যমে মানবতার নজির গড়লেন {n}",
    "এক ব্যাগ {b} রক্ত দিয়ে মানবতার পাশে {n}",
    "স্বেচ্ছায় রক্তদান করে প্রশংসিত {n}"
  ];
  /* ---------- নাম: ইংরেজি হলে অটো বাংলা + ভাই/আপু ---------- */
  var nameCache = {}, nameTimer = 0;
  var VOWELS = { a: "অ", aa: "আ", i: "ই", ii: "ঈ", u: "উ", uu: "ঊ", e: "এ", o: "ও", oi: "ঐ", ou: "ঔ" };
  var VSIGN = { a: "", aa: "া", i: "ি", ii: "ী", u: "ু", uu: "ূ", e: "ে", o: "ো", oi: "ৈ", ou: "ৌ" };
  var CONS = { kh: "খ", gh: "ঘ", ch: "চ", chh: "ছ", jh: "ঝ", th: "থ", dh: "ধ", ph: "ফ", bh: "ভ", sh: "শ", ng: "ং", rh: "ড়",
    k: "ক", g: "গ", c: "ক", j: "জ", t: "ট", d: "দ", n: "ন", p: "প", f: "ফ", b: "ব", v: "ভ", m: "ম", y: "য়", r: "র", l: "ল", s: "স", h: "হ", z: "জ", w: "ও", q: "ক", x: "ক্স" };
  /* অফলাইন ব্যাকআপ: খুব সাধারণ ধ্বনিভিত্তিক রূপান্তর (অনলাইন অনুবাদ না পেলে) */
  var WORDS = { md: "মোঃ", mohammad: "মোহাম্মদ", muhammad: "মুহাম্মদ", mohammed: "মোহাম্মদ", mst: "মোছাঃ", mrs: "মিসেস", mr: "মিস্টার" };
  function localBn(word) {
    var w = word.toLowerCase().replace(/[^a-z]/g, ""); if (!w) return word;
    if (WORDS[w]) return WORDS[w];
    var out = "", i = 0, afterCons = false;
    while (i < w.length) {
      var t3 = w.substr(i, 3), t2 = w.substr(i, 2), ch = w[i], k = null, v = null;
      if (t3 === "chh") { k = CONS.chh; i += 3; }
      else if (t2.length === 2 && CONS[t2]) { k = CONS[t2]; i += 2; }
      else if (VSIGN[t2] != null && t2.length === 2) { v = t2; i += 2; }
      else if (CONS[ch] && !/[aeiou]/.test(ch)) { k = CONS[ch]; i += 1; }
      else { v = ch; i += 1; }
      if (k) { out += k; afterCons = true; }
      else if (VOWELS[v]) { out += afterCons ? VSIGN[v] : VOWELS[v]; afterCons = false; }
    }
    return out;
  }
  function localBnName(n) { return n.split(/\s+/).map(localBn).join(" "); }
  function hasLatin(n) { return /[A-Za-z]/.test(n); }
  /* বাংলা নাম: ইংরেজি হলে ক্যাশ/অনুবাদ, বাংলা হলে যেমন আছে তেমন */
  function bnName(n) {
    n = String(n || "").trim().replace(/\s*(ভাই|আপু|বোন|bhai|apu)$/i, "");
    if (!n || !hasLatin(n)) return n;
    return nameCache[n.toLowerCase()] || localBnName(n);
  }
  function fetchBnName(n) {
    n = String(n || "").trim(); var key = n.toLowerCase();
    if (!n || !hasLatin(n) || nameCache[key] || typeof fetch !== "function") return;
    clearTimeout(nameTimer);
    nameTimer = setTimeout(function () {
      var url = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=bn&dt=t&q=" + encodeURIComponent(n);
      fetch(url).then(function (r) { return r.json(); }).then(function (j) {
        var t = (j && j[0] || []).map(function (x) { return x[0] || ""; }).join("").trim();
        if (t && !hasLatin(t)) { nameCache[key] = t; if ((S.vals.name || "").trim().toLowerCase() === key) { S.captionDirty = false; syncAutoLines(); scheduleRender(); } }
      }).catch(function () { /* অফলাইনে স্থানীয় রূপান্তরই থাকবে */ });
    }, 450);
  }
  function salute() { var s = S.vals.salute; return s === "আপু" || s === "বোন" ? "আপু" : "ভাই"; }
  /* নাম + ভাই/আপু, যেমন "রাকিব হোসেন ভাই" */
  function fullName() {
    var n = bnName(S.vals.name);
    return n ? n + " " + salute() : "রক্তদাতা";
  }
  function presetText(i) {
    var n = fullName(), b = S.vals.blood || "B+";
    /* ষষ্ঠী বিভক্তি: ভাই → ভাইয়ের, আপু → আপুর */
    var g = n === "রক্তদাতা" ? "রক্তদাতার" : n + (salute() === "আপু" ? "র" : "য়ের");
    return HEADLINE_PRESETS[i].replace(/\{n\}/g, n).replace(/\{g\}/g, g).replace(/\{b\}/g, b);
  }
  /* অটো জেনারেট: ডোনার টেমপ্লেটে ১০টি শিরোনামের একটি (নাম ও গ্রুপসহ), অন্য টেমপ্লেটে ডিফল্ট লেখা */
  function autoHeadline() {
    if (S.tpl === "donor") return presetText(S.head.idx % HEADLINE_PRESETS.length);
    var tl = TEMPLATES[S.tpl].lines;
    return tl ? tl.join(" ") : "";
  }
  function syncHeadInput() {
    var el = host.querySelector("#pmHeadText"); if (el && document.activeElement !== el) el.value = S.head.t;
    var cb = host.querySelector("#pmHeadAuto"); if (cb) cb.checked = !!S.head.auto;
    var pk = host.querySelector("#pmHeadPick");
    if (pk) {
      for (var i = 0; i < pk.options.length; i++) if (pk.options[i].value !== "") pk.options[i].textContent = bn(+pk.options[i].value + 1) + ". " + presetText(+pk.options[i].value);
      pk.value = S.tpl === "donor" && S.head.auto ? String(S.head.idx % HEADLINE_PRESETS.length) : "";
    }
  }
  function applyPreset(i) {
    S.head.idx = i; S.head.auto = true; S.head.t = autoHeadline();
    S.captionDirty = false;
    if (els.pubTitle) els.pubTitle._dirty = false;
    syncHeadInput(); scheduleRender();
  }
  function markSwatches() {
    var cur = String(S.head.c).toLowerCase();
    host.querySelectorAll("[data-sw]").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-sw").toLowerCase() === cur); });
  }
  /* ডোনারের তথ্য বদলালে (অটো চালু থাকলে) শিরোনাম নিজে বদলে যায় */
  function syncAutoLines() {
    if (S.head.auto) S.head.t = autoHeadline();
    syncHeadInput();
  }
  function resetHeadline() { S.head.auto = true; S.head.t = autoHeadline(); }
  function syncLineSizes() {
    var el = host.querySelector("#pmHeadSize"); if (el && !S.head.s) el.value = defSize();
  }
  function headlineText() {
    return String(S.head.t || "").replace(/\s+/g, " ").trim();
  }
  function buildBlocks(c, VW) {
    var b = headBlock(c, VW);
    return b ? [b] : [];
  }

  function drawContent(c, VW, BH, footerH) {
    var blocks = buildBlocks(c, VW);
    if (!blocks.length) return;
    var top = 108, bottom = BH - footerH - 22, avail = bottom - top;
    var total = 0; blocks.forEach(function (k, i) { total += k.h + (i ? k.gap : 0); });
    var sc = total > avail ? avail / total : 1, th = total * sc;
    /* উপর-নিচ স্লাইডার: মাঝখান থেকে সর্বোচ্চ ১১০px (লম্বা মাপে আরও বেশি) ওপরে/নিচে সরানো যায় */
    var range = Math.max(110, avail * 0.35);
    var y0 = top + (avail - th) / 2 + ((S.textY || 0) / 100) * range;
    y0 = clamp(y0, 24, Math.max(24, BH - footerH - 8 - th));
    var y = y0;
    c.save();
    if (sc < 1) { c.translate(VW / 2, y0); c.scale(sc, sc); c.translate(-VW / 2, -y0); }
    blocks.forEach(function (k, i) {
      if (i) y += k.gap;
      k.draw(c, y, VW / 2);
      y += k.h;
    });
    c.restore();
  }

  function drawFooter(c, VW, BH, fh) {
    var cols = [];
    var d = fmtDate(S.vals.date);
    if (d) cols.push({ t: d });
    if (S.vals.fMid && S.vals.fMid.trim()) cols.push({ t: S.vals.fMid.trim() });
    if (S.vals.fRight && S.vals.fRight.trim()) cols.push({ t: S.vals.fRight.trim(), latin: !/[\u0980-\u09FF]/.test(S.vals.fRight) });
    if (!cols.length) return;
    var y0 = BH - fh;
    c.save();
    c.fillStyle = "rgba(0,0,0,.30)"; c.fillRect(0, y0, VW, fh);
    var gl = c.createLinearGradient(0, 0, VW, 0);
    gl.addColorStop(0, "rgba(201,162,91,0)"); gl.addColorStop(0.5, "rgba(201,162,91,.85)"); gl.addColorStop(1, "rgba(201,162,91,0)");
    c.fillStyle = gl; c.fillRect(0, y0, VW, 2.5);
    c.restore();
    var cw = VW / cols.length;
    cols.forEach(function (col, i) {
      var cx = cw * i + cw / 2;
      var f = fitText(c, col.t, { size: 36, min: 20, maxW: cw - 60, weight: 500, maxLines: 1 });
      c.font = (col.latin ? "500 " : "500 ") + f.size + "px " + (col.latin ? FONT_L : FONT_B);
      drawLine(c, f.lines[0], cx, y0 + fh / 2 + f.size * 0.34, f.size, { weight: 500, color: IVORY, latin: col.latin });
      if (i) {
        c.save(); var sg = c.createLinearGradient(0, y0 + 18, 0, y0 + fh - 18);
        sg.addColorStop(0, "rgba(201,162,91,0)"); sg.addColorStop(0.5, GOLD); sg.addColorStop(1, "rgba(201,162,91,0)");
        c.fillStyle = sg; c.fillRect(cw * i - 1.5, y0 + 14, 3, fh - 28); c.restore();
      }
    });
  }

  function render(cv, Q) {
    var P = SIZES[S.size] || SIZES["4x5"], W = P.w, H = P.h;
    cv.width = Math.round(W * Q); cv.height = Math.round(H * Q);
    var c = cv.getContext("2d");
    c.setTransform(Q, 0, 0, Q, 0, 0);
    c.textBaseline = "alphabetic";
    var T = photoHeight(P), BH = H - T, VW = W, th = THEMES[S.theme] || THEMES.red;
    drawPhoto(c, W, T);
    if (S.showBrand) drawBrand(c, W);
    c.save();
    c.translate(0, T);
    drawBannerBg(c, VW, BH, th);
    var fh = S.showFooter ? 86 : 0;
    if (S.showWatermark) drawWatermark(c, VW, BH, fh);
    drawContent(c, VW, BH, fh);
    if (S.showFooter) drawFooter(c, VW, BH, fh);
    if (S.showLogo) drawLogo(c, VW / 2, 0, 84);
    if (S.tpl === "donor" && S.showBadges) {
      var v = S.vals;
      if (v.blood) drawBloodBadge(c, VW / 2 + 262, -18, 66, v.blood);
      if (parseInt(v.visits, 10) > 0) drawVisitBadge(c, VW / 2 - 262, -18, 66, ordinal(v.visits));
    }
    c.restore();
  }

  /* ============================================================
     ক্যাপশন
     ============================================================ */
  function buildCaption() {
    var v = S.vals, d = fmtDate(v.date), L = [], h = headlineText().replace(/\s*\n\s*/g, " ");
    if (S.tpl === "donor") {
      L.push("🩸 " + h + "!", "");
      if (v.name) L.push("👤 রক্তদাতা: " + fullName());
      if (v.blood) L.push("🩸 রক্তের গ্রুপ: " + v.blood);
      if (v.hospital) L.push("🏥 স্থান: " + v.hospital);
      if (d) L.push("📅 তারিখ: " + d);
      if (parseInt(v.visits, 10) > 0) L.push("🔁 এটি তাঁর " + ordinal(v.visits) + " বার রক্তদান");
      L.push("", "আপনার এই মহৎ উদ্যোগ আরও অনেককে অনুপ্রাণিত করবে। 🤍", "", "রক্তদাতা হতে বা রক্তের প্রয়োজনে: " + (v.fRight || "ourbnb.org"), "#" + "BloodNetworkBaraikhali #রক্তদান #ব্লাডনেটওয়ার্কবাড়ৈখালী");
    } else {
      if (h) L.push(h);
      if (S.tpl === "custom" && v.note) L.push("", v.note);
      L.push("", "— " + ORG, (v.fRight || ""));
    }
    return L.join("\n").trim();
  }
  function defaultTitle() {
    return headlineText().replace(/\s*\n\s*/g, " ") || "নিউজ পোস্টার";
  }

  /* ============================================================
     UI
     ============================================================ */
  var cv, rafId = 0, els = {};
  function scheduleRender() {
    if (rafId) return;
    rafId = requestAnimationFrame(function () {
      rafId = 0;
      try { render(cv, 1); } catch (e) { console.log("poster render failed:", e); }
      if (!S.captionDirty && els.caption) els.caption.value = S.caption = buildCaption();
      if (els.pubTitle && !els.pubTitle._dirty) els.pubTitle.value = defaultTitle();
    });
  }

  (function () {
    var st = document.createElement("style");
    st.textContent = ".pmLinesBox{margin:0 0 14px}.pmLinesHead{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}" +
      ".pmLineCols,.pmLine{display:grid;grid-template-columns:22px minmax(0,1fr) 46px 72px;gap:8px;align-items:center}.pmLineCols{font-size:12px;opacity:.7;margin-bottom:4px}" +
      ".pmLine{margin-bottom:8px}.pmLn{font-weight:700;text-align:center}.pmColor{width:46px;height:42px;padding:2px;border:1px solid var(--line,#ddd);border-radius:10px;background:#fff;cursor:pointer}" +
      ".pmLine .textInput{margin:0;min-width:0}" +
      ".pmChk{display:flex;align-items:flex-start;gap:8px;font-size:13px;margin:0 0 10px;cursor:pointer}.pmChk input{margin-top:3px}.pmShBox{border:1px solid var(--line,#ddd);border-radius:12px;padding:10px;margin:4px 0 10px}.pmSw{display:flex;flex-wrap:wrap;gap:6px;margin:-2px 0 10px 30px}.pmSw button{width:24px;height:24px;border-radius:50%;border:2px solid rgba(0,0,0,.18);padding:0;cursor:pointer;box-shadow:inset 0 0 0 1px rgba(255,255,255,.4)}.pmSw button.on{outline:2px solid #9E1B32;outline-offset:2px}";
    document.head.appendChild(st);
  })();
  function slHtml(key, label, min, max) {
    var v = S.head.sh[key];
    return '<div class="pmSliders" style="margin:0 0 6px"><label>' + label + ' <output id="pmHs_' + key + '">' + bn(v) + '</output><input type="range" data-hs="' + key + '" min="' + min + '" max="' + max + '" step="1" value="' + v + '"></label></div>';
  }
  function linesHtml() {
    var H = S.head, donor = S.tpl === "donor";
    var h = '<div class="pmLinesBox"><div class="pmLinesHead"><b>শিরোনাম</b>' +
      '<button type="button" class="btn small" id="pmAutoLines">🔄 অটো জেনারেট</button></div>' +
      '<label class="pmChk"><input type="checkbox" id="pmHeadAuto"' + (H.auto ? " checked" : "") + '> অটো জেনারেট চালু — নাম/রক্তের গ্রুপ বদলালে লেখা নিজে বদলাবে</label>' +
      (donor ? '<div class="field" style="margin:0 0 10px"><label for="pmHeadPick">তৈরি শিরোনাম বেছে নিন (১০টি)</label><select class="selectInput" id="pmHeadPick"><option value="">— নিজে লিখেছেন —</option>' +
        HEADLINE_PRESETS.map(function (x, i) { return '<option value="' + i + '"' + (H.auto && H.idx % HEADLINE_PRESETS.length === i ? " selected" : "") + ">" + bn(i + 1) + ". " + esc(presetText(i)) + "</option>"; }).join("") + "</select></div>" : "") +
      '<div class="field" style="margin:0 0 10px"><label for="pmHeadText">শিরোনাম লিখুন</label><textarea class="textArea" id="pmHeadText" rows="3" maxlength="160" placeholder="এখানে শিরোনাম লিখুন (নিজে লিখলে অটো বন্ধ হয়ে যাবে)">' + esc(H.t) + '</textarea></div>' +
      '<div class="pmLineCols"><span></span><span>লেখার রঙ</span><span></span><span>সাইজ</span></div>' +
      '<div class="pmLine"><span class="pmLn">Aa</span><span class="hint" style="margin:0">ডিফল্ট সাদা</span>' +
        '<input type="color" class="pmColor" id="pmHeadColor" value="' + esc(H.c) + '" title="লেখার রঙ">' +
        '<input type="number" class="textInput" id="pmHeadSize" min="16" max="220" inputmode="numeric" value="' + (H.s || defSize()) + '" title="ফন্ট সাইজ (px)"></div>' +
      '<div class="pmSw" style="margin-left:0">' + SWATCHES.map(function (w) {
        return '<button type="button" data-sw="' + w[0] + '" title="' + w[1] + '" style="background:' + w[0] + '"' + (String(H.c).toLowerCase() === w[0].toLowerCase() ? ' class="on"' : "") + "></button>";
      }).join("") + "</div>" +
      '<div class="pmShBox"><label class="pmChk" style="margin:0 0 8px"><input type="checkbox" id="pmShOn"' + (H.sh.on ? " checked" : "") + '> <b>টেক্সট শ্যাডো</b></label>' +
        '<div class="pmLine" style="grid-template-columns:minmax(0,1fr) 46px"><span class="hint" style="margin:0">শ্যাডোর রঙ</span><input type="color" class="pmColor" id="pmShColor" value="' + esc(H.sh.color) + '" title="শ্যাডোর রঙ"></div>' +
        slHtml("op", "গাঢ়তা %", 0, 100) + slHtml("blur", "ঝাপসা (Blur)", 0, 60) + slHtml("x", "ডান-বাম", -30, 30) + slHtml("y", "উপর-নিচ (শ্যাডো)", -30, 30) + "</div>" +
      '<div class="pmSliders" style="margin:6px 0 8px"><label>শিরোনাম উপর-নিচ <output id="pmTyO">' + bn(S.textY) + '</output><input type="range" id="pmTextY" min="-100" max="100" step="1" value="' + S.textY + '"></label></div>';
    return h + '<div class="hint">লেখা বেশি চওড়া হলে নিজে লাইন ভেঙে ও ছোট হয়ে পোস্টারে ঢুকে যায়। নতুন লাইন চাইলে Enter চাপুন।</div></div>';
  }

  function fieldHtml(f) {
    var v = S.vals[f.k] == null ? "" : S.vals[f.k], id = "pm_f_" + f.k, cls = "field" + (f.span === 2 ? " span2" : "");
    var inner;
    if (f.t === "select") inner = '<select class="selectInput" id="' + id + '" data-k="' + f.k + '">' + f.o.map(function (o) { return '<option' + (o === v ? " selected" : "") + ">" + esc(o) + "</option>"; }).join("") + "</select>";
    else if (f.t === "textarea") inner = '<textarea class="textArea" rows="3"' + (f.max ? ' maxlength="' + f.max + '"' : "") + ' id="' + id + '" data-k="' + f.k + '"' + '>' + esc(v) + "</textarea>";
    else inner = '<input class="textInput" id="' + id + '" data-k="' + f.k + '" type="' + (f.t === "number" ? "number" : "text") + '"' + (f.t === "number" ? ' min="0" max="999" inputmode="numeric"' : "") + ' value="' + esc(v) + '">';
    return '<div class="' + cls + '"><label for="' + id + '">' + esc(f.l) + "</label>" + inner + "</div>";
  }

  function buildUI() {
    var tplBtns = Object.keys(TEMPLATES).map(function (k) {
      var t = TEMPLATES[k];
      return '<button type="button" class="pmTpl" data-tpl="' + k + '"><i class="fa-solid ' + t.icon + '" aria-hidden="true"></i><b>' + esc(t.label) + "</b></button>";
    }).join("");
    var themeBtns = Object.keys(THEMES).map(function (k) {
      return '<button type="button" class="pmTheme" data-theme="' + k + '" title="' + THEMES[k].name + '" style="--c:' + THEMES[k].chip + '"><span></span>' + THEMES[k].name + "</button>";
    }).join("");

    host.innerHTML =
      '<div class="pmWrap">' +
      '<div class="pmPreview"><div class="card pmStageCard">' +
        '<div class="pmStage"><canvas id="pmCanvas" aria-label="পোস্টার প্রিভিউ"></canvas></div>' +
        '<div class="pmActions">' +
          '<button type="button" class="btn primary" id="pmDlPng"><i class="fa-solid fa-download" aria-hidden="true"></i> PNG ডাউনলোড</button>' +
          '<button type="button" class="btn" id="pmDlJpg"><i class="fa-solid fa-file-image" aria-hidden="true"></i> JPG</button>' +
          '<button type="button" class="btn" id="pmShare" style="display:none"><i class="fa-solid fa-share-nodes" aria-hidden="true"></i> শেয়ার</button>' +
        '</div>' +
        '<div class="pmQuality"><label for="pmQ">ডাউনলোডের সাইজ</label><select class="selectInput" id="pmQ"><option value="1">স্ট্যান্ডার্ড — ১০৮০ পিক্সেল (ফেসবুকের জন্য যথেষ্ট)</option><option value="2">HD — ২১৬০ পিক্সেল (প্রিন্ট / বড় স্ক্রিন)</option></select></div>' +
      '</div></div>' +
      '<div class="pmControls">' +
        '<div class="card"><h3><i class="fa-solid fa-table-cells-large" aria-hidden="true"></i> টেমপ্লেট বেছে নিন</h3><div class="pmTplRow">' + tplBtns + '</div><div class="hint" id="pmTplDesc" style="margin-top:10px"></div></div>' +
        '<div class="card" id="pmDonorPick"><h3><i class="fa-solid fa-user-check" aria-hidden="true"></i> ডোনেশন রেকর্ড থেকে অটো-ফিল</h3>' +
          '<div class="field" style="margin-bottom:0"><label for="pmDonorInput">ডোনার খুঁজুন (নাম / হাসপাতাল / নম্বর লিখুন)</label><input class="textInput" id="pmDonorInput" list="pmDonorList" placeholder="যেমন: রাকিব…" autocomplete="off"><datalist id="pmDonorList"></datalist>' +
          '<div class="hint" id="pmDonorHint">বেছে নিলে নাম, রক্তের গ্রুপ, হাসপাতাল, রক্তদানের সংখ্যা, তারিখ ও ছবি নিজে থেকে বসে যাবে — চাইলে নিচে বদলাতে পারবেন।</div></div></div>' +
        '<div class="card"><h3><i class="fa-solid fa-pen-to-square" aria-hidden="true"></i> লেখা সম্পাদনা</h3><div id="pmLines"></div><div class="formGrid" id="pmFields"></div>' +
          '<div class="formGrid" style="margin-top:2px"><div class="field"><label for="pm_f_date">তারিখ</label><input class="textInput" type="date" id="pm_f_date" data-k="date"></div>' +
          '<div class="field"><label for="pm_f_fMid">ফুটার — মাঝের লেখা</label><input class="textInput" id="pm_f_fMid" data-k="fMid"></div>' +
          '<div class="field span2"><label for="pm_f_fRight">ফুটার — ডান পাশের লেখা (ওয়েবসাইট)</label><input class="textInput" id="pm_f_fRight" data-k="fRight"></div></div></div>' +
        '<div class="card"><h3><i class="fa-solid fa-image" aria-hidden="true"></i> উপরের ছবি</h3>' +
          '<div class="pmPhotoBtns"><button type="button" class="btn small" id="pmPickPhoto"><i class="fa-solid fa-upload" aria-hidden="true"></i> ছবি আপলোড</button><button type="button" class="btn small danger" id="pmClearPhoto"><i class="fa-solid fa-trash" aria-hidden="true"></i> মুছুন</button><input type="file" id="pmFile" accept="image/*" hidden></div>' +
          '<div class="field" style="margin:12px 0 6px"><label for="pmRatio">ছবির রেশিও (আলাদাভাবে বেছে নিন)</label><select class="selectInput" id="pmRatio">' + Object.keys(RATIOS).map(function (k) { return '<option value="' + k + '">' + esc(RATIOS[k][2]) + "</option>"; }).join("") + '</select><div class="hint" id="pmRatioHint"></div></div>' +
          '<div class="pmSliders"><label>জুম <output id="pmZoomO">১০০%</output><input type="range" id="pmZoom" min="100" max="300" step="5" value="100"></label>' +
          '<label>ডান-বাম <output id="pmXO">০</output><input type="range" id="pmX" min="-100" max="100" step="1" value="0"></label>' +
          '<label>উপর-নিচ <output id="pmYO">০</output><input type="range" id="pmY" min="-100" max="100" step="1" value="0"></label></div>' +
          '<div class="hint">ছবি না দিলে একটি ডিফল্ট ব্লাড-ডিজাইন দেখাবে। জুম বাড়ালে ছবি সরানো যায়; কম্পিউটারে প্রিভিউয়ের ওপর মাউস দিয়ে টেনেও সরানো যায়।</div></div>' +
        '<div class="card"><h3><i class="fa-solid fa-palette" aria-hidden="true"></i> স্টাইল</h3>' +
          '<div class="pmThemes">' + themeBtns + '</div>' +
          '<div class="formGrid" style="margin-top:14px"><div class="field" style="margin-bottom:6px"><label for="pmSize">পোস্টারের মাপ</label><select class="selectInput" id="pmSize">' + Object.keys(SIZES).map(function (k) { return '<option value="' + k + '">' + esc(SIZES[k].label) + "</option>"; }).join("") + '</select></div>' +
          '<div class="field" style="margin-bottom:6px"><label for="pmFont">বাংলা ফন্ট</label><select class="selectInput" id="pmFont">' + Object.keys(FONTS).map(function (k) { return '<option value="' + k + '">' + esc(FONTS[k].name) + "</option>"; }).join("") + '</select></div></div>' +
          '<div class="pmChecks"><label class="checkRow"><input type="checkbox" id="pmLogo" checked> লোগো দেখান</label><label class="checkRow"><input type="checkbox" id="pmBrand" checked> উপরে বাঁয়ে “Blood Network Baraikhali” লেখা</label><label class="checkRow"><input type="checkbox" id="pmWm" checked> লেখার পেছনে লোগো ওয়াটারমার্ক</label><label class="checkRow" id="pmBadgesRow"><input type="checkbox" id="pmBadges" checked> রক্তের গ্রুপ ও সংখ্যার ব্যাজ</label><label class="checkRow"><input type="checkbox" id="pmFooter" checked> নিচের ফুটার বার</label></div></div>' +
        '<div class="card"><h3><i class="fa-solid fa-align-left" aria-hidden="true"></i> ফেসবুক ক্যাপশন</h3>' +
          '<textarea class="textArea" id="pmCaption" rows="8"></textarea>' +
          '<div class="pmActions" style="margin-top:10px"><button type="button" class="btn small" id="pmCopyCap"><i class="fa-solid fa-copy" aria-hidden="true"></i> ক্যাপশন কপি</button><button type="button" class="btn small" id="pmResetCap"><i class="fa-solid fa-rotate" aria-hidden="true"></i> আবার অটো তৈরি</button></div></div>' +
        '<div class="card"><h3><i class="fa-solid fa-newspaper" aria-hidden="true"></i> সাইটে সংবাদ হিসেবে প্রকাশ</h3>' +
          '<div class="formGrid"><div class="field span2"><label for="pmPubTitle">সংবাদের শিরোনাম</label><input class="textInput" id="pmPubTitle"></div>' +
          '<div class="field"><label for="pmPubCat">ক্যাটাগরি</label><select class="selectInput" id="pmPubCat"><option>সাধারণ</option><option>মাসিক কার্যক্রম</option><option>ঘোষণা</option><option>স্বাস্থ্য টিপস</option><option>মিথ ভাঙা</option></select></div></div>' +
          '<div class="hint" style="margin:-4px 0 12px">পোস্টারটি থাম্বনেইল ও রিপোর্ট ছবি হিসেবে আপলোড হবে; ক্যাপশনটি সংবাদের বিবরণ হবে। পরে "সংবাদ" ট্যাব থেকে এডিট করা যাবে।</div>' +
          '<button type="button" class="btn primary" id="pmPublish"><i class="fa-solid fa-cloud-arrow-up" aria-hidden="true"></i> সংবাদে প্রকাশ করুন</button></div>' +
      '</div></div>';

    cv = document.getElementById("pmCanvas");
    ["caption", "pubTitle", "donorInput", "donorList", "donorHint", "file", "zoom", "x", "y", "zoomO", "xO", "yO"].forEach(function (k) {
      els[k] = document.getElementById({ caption: "pmCaption", pubTitle: "pmPubTitle", donorInput: "pmDonorInput", donorList: "pmDonorList", donorHint: "pmDonorHint", file: "pmFile", zoom: "pmZoom", x: "pmX", y: "pmY", zoomO: "pmZoomO", xO: "pmXO", yO: "pmYO" }[k]);
    });
    buildFields();
    syncStaticControls();
    wire();
  }

  function buildFields() {
    document.getElementById("pmLines").innerHTML = linesHtml();
    document.getElementById("pmFields").innerHTML = TEMPLATES[S.tpl].fields.map(fieldHtml).join("");
    document.getElementById("pmTplDesc").textContent = TEMPLATES[S.tpl].desc;
    document.getElementById("pmDonorPick").style.display = S.tpl === "donor" ? "" : "none";
    document.getElementById("pmBadgesRow").style.display = S.tpl === "donor" ? "" : "none";
    host.querySelectorAll(".pmTpl").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-tpl") === S.tpl); });
    ["date", "fMid", "fRight"].forEach(function (k) { var el = document.getElementById("pm_f_" + k); if (el) el.value = S.vals[k] || ""; });
  }
  function updateRatioHint() {
    var P = SIZES[S.size] || SIZES["4x5"], r = RATIOS[S.photoRatio] || RATIOS["19x9"], want = Math.round(P.w * r[1] / r[0]), got = photoHeight(P), el = document.getElementById("pmRatioHint");
    if (!el) return;
    el.textContent = want > got
      ? "এই পোস্টার মাপে নিচের লেখার জায়গা রাখতে ছবি সর্বোচ্চ " + bn(P.w) + "×" + bn(got) + " পর্যন্ত বড় হতে পারে — তাই রেশিও একটু ছোট হয়েছে। আরও লম্বা মাপ বেছে নিলে পুরো রেশিও পাবেন।"
      : "ছবির মাপ এখন " + bn(P.w) + "×" + bn(got) + " পিক্সেল।";
  }
  function syncStaticControls() {
    document.getElementById("pmRatio").value = S.photoRatio; updateRatioHint();
    host.querySelectorAll(".pmTheme").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-theme") === S.theme); });
    document.getElementById("pmSize").value = S.size;
    document.getElementById("pmFont").value = S.font;
    document.getElementById("pmWm").checked = S.showWatermark;
    document.getElementById("pmQ").value = String(S.quality);
    document.getElementById("pmLogo").checked = S.showLogo;
    document.getElementById("pmBrand").checked = S.showBrand;
    document.getElementById("pmBadges").checked = S.showBadges;
    document.getElementById("pmFooter").checked = S.showFooter;
    els.caption.value = S.caption = buildCaption();
    els.pubTitle.value = defaultTitle();
    syncPhotoControls();
  }
  function syncPhotoControls() {
    if (!els.zoom) return;
    els.zoom.value = Math.round(S.zoom * 100); els.x.value = Math.round(S.fx * 100); els.y.value = Math.round(S.fy * 100);
    els.zoomO.textContent = bn(Math.round(S.zoom * 100)) + "%"; els.xO.textContent = bn(Math.round(S.fx * 100)); els.yO.textContent = bn(Math.round(S.fy * 100));
  }

  /* ---------- ডোনার তালিকা ---------- */
  function refreshDonors() {
    var list = (typeof landingData !== "undefined" && landingData && Array.isArray(landingData.donationRecords)) ? landingData.donationRecords : [];
    records = list.slice().sort(function (a, b) { return String(b.date || b.donationDate || "").localeCompare(String(a.date || a.donationDate || "")); }).slice(0, 400);
    labelMap = {};
    els.donorList.innerHTML = records.map(function (r) {
      var label = [r.name || "", r.bloodGroup || "", r.hospitalName || "", r.donationNo ? "#" + r.donationNo : ""].filter(Boolean).join(" · ");
      labelMap[label] = r;
      return '<option value="' + esc(label) + '"></option>';
    }).join("");
    els.donorHint.textContent = records.length
      ? "বেছে নিলে নাম, রক্তের গ্রুপ, হাসপাতাল, রক্তদানের সংখ্যা, তারিখ ও ছবি নিজে থেকে বসে যাবে — চাইলে নিচে বদলাতে পারবেন। (" + bn(records.length) + "টি রেকর্ড)"
      : "ডোনেশন রেকর্ড এখনও লোড হয়নি বা খালি — নিচের ঘরগুলো হাতে লিখুন।";
  }
  function pickDonor(r) {
    var v = S.vals;
    v.name = r.name || v.name;
    if (r.gender) v.salute = (r.gender === "বোন" || r.gender === "আপু") ? "আপু" : "ভাই";
    fetchBnName(v.name);
    if (r.bloodGroup) v.blood = r.bloodGroup;
    v.hospital = r.hospitalName || "";
    v.visits = r.visitCount ? String(r.visitCount) : "";
    v.date = r.date || r.donationDate || v.date;
    S.captionDirty = false;
    resetHeadline();
    buildFields(); scheduleRender();
    var img = r.image || r.imageBackup;
    if (r.hidePhoto) { toast("এই ডোনার ছবি লুকিয়ে রাখতে চেয়েছেন — ছবি নেওয়া হয়নি"); return; }
    if (img) {
      loadRemote(img).then(function (ok) {
        if (!ok) toast("ডোনারের ছবি সরাসরি নেওয়া যায়নি — ছবি সেভ করে ‘ছবি আপলোড’ দিন");
      });
    }
  }

  /* ---------- ইভেন্ট ---------- */
  function wire() {
    host.addEventListener("input", function (e) {
      var t = e.target, id = t.id, hs = t.getAttribute && t.getAttribute("data-hs");
      if (id === "pmTextY") { S.textY = +t.value; var o = document.getElementById("pmTyO"); if (o) o.textContent = bn(S.textY); scheduleRender(); return; }
      if (id === "pmHeadText") {
        S.head.t = t.value; S.head.auto = false; S.captionDirty = false;
        var cb = host.querySelector("#pmHeadAuto"); if (cb) cb.checked = false;
        var pk = host.querySelector("#pmHeadPick"); if (pk) pk.value = "";
        scheduleRender(); return;
      }
      if (id === "pmHeadColor") { S.head.c = t.value; markSwatches(); scheduleRender(); return; }
      if (id === "pmHeadSize") { var n = parseInt(t.value, 10); S.head.s = n > 0 ? clamp(n, 16, 220) : 0; scheduleRender(); return; }
      if (id === "pmShColor") { S.head.sh.color = t.value; scheduleRender(); return; }
      if (hs) { S.head.sh[hs] = +t.value; var ho = document.getElementById("pmHs_" + hs); if (ho) ho.textContent = bn(+t.value); scheduleRender(); return; }
      var k = t.getAttribute && t.getAttribute("data-k");
      if (k) {
        S.vals[k] = t.value;
        if (k === "name") fetchBnName(t.value);
        if (k === "name" || k === "salute" || k === "blood") { S.captionDirty = false; syncAutoLines(); }
        scheduleRender();
      }
    });
    host.addEventListener("change", function (e) {
      var t = e.target;
      if (t.id === "pmHeadPick") { if (t.value !== "") applyPreset(+t.value); return; }
      if (t.id === "pmHeadAuto") { S.head.auto = t.checked; if (t.checked) { S.head.t = autoHeadline(); S.captionDirty = false; syncHeadInput(); } scheduleRender(); return; }
      if (t.id === "pmShOn") { S.head.sh.on = t.checked; scheduleRender(); return; }
      if (t.id === "pmHeadSize") { if (!S.head.s) t.value = defSize(); return; }
      var k = t.getAttribute && t.getAttribute("data-k");
      if (k) {
        S.vals[k] = t.value;
        if (k === "name" || k === "salute" || k === "blood") syncAutoLines();
        scheduleRender();
      }
    });
    host.addEventListener("click", function (e) {
      var sw = e.target.closest("[data-sw]");
      if (sw) {
        S.head.c = sw.getAttribute("data-sw");
        var ci = host.querySelector("#pmHeadColor"); if (ci) ci.value = S.head.c;
        markSwatches(); scheduleRender(); return;
      }
      if (e.target.closest("#pmAutoLines")) {
        if (S.tpl === "donor") S.head.idx = (S.head.idx + 1) % HEADLINE_PRESETS.length;
        S.head.auto = true; S.head.t = autoHeadline(); S.captionDirty = false;
        if (els.pubTitle) els.pubTitle._dirty = false;
        syncHeadInput(); scheduleRender(); return;
      }
      var t = e.target.closest("[data-tpl]");
      if (t) { applyTemplate(t.getAttribute("data-tpl")); resetHeadline(); S.captionDirty = false; buildFields(); els.caption.value = S.caption = buildCaption(); els.pubTitle._dirty = false; scheduleRender(); return; }
      var th = e.target.closest("[data-theme]");
      if (th) { S.theme = th.getAttribute("data-theme"); syncStaticControls(); scheduleRender(); }
    });
    document.getElementById("pmSize").addEventListener("change", function () { S.size = this.value; syncLineSizes(); updateRatioHint(); scheduleRender(); });
    document.getElementById("pmRatio").addEventListener("change", function () { S.photoRatio = this.value; updateRatioHint(); scheduleRender(); });
    document.getElementById("pmFont").addEventListener("change", function () {
      S.font = this.value; FONT_B = fontStack(S.font); scheduleRender();
      fontsReady().then(scheduleRender);
    });
    document.getElementById("pmWm").addEventListener("change", function () { S.showWatermark = this.checked; scheduleRender(); });
    document.getElementById("pmQ").addEventListener("change", function () { S.quality = +this.value || 1; });
    document.getElementById("pmLogo").addEventListener("change", function () { S.showLogo = this.checked; scheduleRender(); });
    document.getElementById("pmBrand").addEventListener("change", function () { S.showBrand = this.checked; scheduleRender(); });
    document.getElementById("pmBadges").addEventListener("change", function () { S.showBadges = this.checked; scheduleRender(); });
    document.getElementById("pmFooter").addEventListener("change", function () { S.showFooter = this.checked; scheduleRender(); });

    document.getElementById("pmPickPhoto").addEventListener("click", function () { els.file.click(); });
    els.file.addEventListener("change", function () { loadFile(this.files && this.files[0]); this.value = ""; });
    document.getElementById("pmClearPhoto").addEventListener("click", function () { S.photo = null; S.zoom = 1; S.fx = 0; S.fy = 0; syncPhotoControls(); scheduleRender(); });
    els.zoom.addEventListener("input", function () { S.zoom = this.value / 100; syncPhotoControls(); scheduleRender(); });
    els.x.addEventListener("input", function () { S.fx = this.value / 100; syncPhotoControls(); scheduleRender(); });
    els.y.addEventListener("input", function () { S.fy = this.value / 100; syncPhotoControls(); scheduleRender(); });

    /* মাউস দিয়ে ছবি টানা (টাচে স্ক্রল ঠিক থাকে, তাই শুধু মাউস/পেন) */
    var drag = null;
    cv.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "touch" || !S.photo || (!S._slackX && !S._slackY)) return;
      drag = { x: e.clientX, y: e.clientY, fx: S.fx, fy: S.fy }; cv.setPointerCapture(e.pointerId); cv.classList.add("grab");
    });
    cv.addEventListener("pointermove", function (e) {
      if (!drag) return;
      var k = 1080 / cv.clientWidth;
      if (S._slackX) S.fx = clamp(drag.fx + (e.clientX - drag.x) * k / S._slackX, -1, 1);
      if (S._slackY) S.fy = clamp(drag.fy + (e.clientY - drag.y) * k / S._slackY, -1, 1);
      syncPhotoControls(); scheduleRender();
    });
    function endDrag() { drag = null; cv.classList.remove("grab"); }
    cv.addEventListener("pointerup", endDrag); cv.addEventListener("pointercancel", endDrag);

    els.donorInput.addEventListener("focus", refreshDonors);
    els.donorInput.addEventListener("change", function () {
      var r = labelMap[this.value];
      if (r) pickDonor(r); else if (this.value) toast("তালিকা থেকে একটি ডোনার বেছে নিন");
    });

    els.caption.addEventListener("input", function () { S.captionDirty = true; S.caption = this.value; });
    els.pubTitle.addEventListener("input", function () { this._dirty = true; });
    document.getElementById("pmResetCap").addEventListener("click", function () { S.captionDirty = false; els.caption.value = S.caption = buildCaption(); toast("ক্যাপশন আবার তৈরি হয়েছে"); });
    document.getElementById("pmCopyCap").addEventListener("click", function () {
      var txt = els.caption.value;
      (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { toast("ক্যাপশন কপি হয়েছে ✓"); }, function () { els.caption.select(); document.execCommand("copy"); toast("ক্যাপশন কপি হয়েছে ✓"); });
    });

    document.getElementById("pmDlPng").addEventListener("click", function () { download("png"); });
    document.getElementById("pmDlJpg").addEventListener("click", function () { download("jpg"); });
    document.getElementById("pmShare").addEventListener("click", share);
    document.getElementById("pmPublish").addEventListener("click", publish);

    try {
      var f = new File([new Blob(["x"])], "a.png", { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [f] })) document.getElementById("pmShare").style.display = "";
    } catch (e) { /* শেয়ার সাপোর্ট নেই */ }
  }

  /* ---------- এক্সপোর্ট ---------- */
  function fileStamp() {
    var d = new Date(), p = function (n) { return String(n).padStart(2, "0"); };
    return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + "-" + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds());
  }
  function exportBlob(type, Q, quality) {
    return new Promise(function (resolve, reject) {
      var mime = type === "jpg" ? "image/jpeg" : "image/png";
      /* বড় (HD) মাপে ব্রাউজার ব্যর্থ হলে স্ট্যান্ডার্ড মাপে আবার চেষ্টা */
      function attempt(q) {
        var off = document.createElement("canvas");
        try { render(off, q); } catch (e) { if (q > 1) return attempt(1); reject(e); return; }
        try {
          off.toBlob(function (b) {
            if (b) resolve(b); else if (q > 1) attempt(1); else reject(new Error("blob"));
          }, mime, quality || 0.95);
        } catch (e) { reject(e); }
      }
      attempt(Q);
    });
  }
  function taintMsg() { toast("এই ছবিটি ডাউনলোডের জন্য নিরাপদ নয় — ছবিটি ফোন/কম্পিউটারে সেভ করে ‘ছবি আপলোড’ দিন"); }
  function fontsReady() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    /* বাংলা + ইংরেজি অক্ষর দুটোই লোড করা, নইলে O+ / AB+ অন্য ফন্টে আঁকা হয় */
    var sample = "অআকখ ব্লাড নেটওয়ার্ক ০১২৩ রক্তদান ও ফ্র ক্ষ ABO+-0123456789 abcdefghijklmnopqrstuvwxyz.", jobs = [];
    var fams = [(FONTS[S.font] || FONTS.hind).fam, "Hind Siliguri"];
    [500, 600, 700, 800].forEach(function (w) {
      fams.forEach(function (f) { jobs.push(document.fonts.load(w + ' 40px "' + f + '"', sample)); });
    });
    jobs.push(document.fonts.load('800 40px "Inter"', "O+ A- AB+ 0123456789"), document.fonts.load('500 40px "Inter"', "ourbnb.org"));
    /* ফন্ট সার্ভার ধীর/বন্ধ থাকলেও ডাউনলোড যেন আটকে না থাকে — সর্বোচ্চ ৩ সেকেন্ড অপেক্ষা */
    return new Promise(function (resolve) {
      var done = false, fin = function () { if (!done) { done = true; resolve(); } };
      setTimeout(fin, 3000);
      Promise.all(jobs).then(fin, fin);
    });
  }
  function download(type) {
    fontsReady().then(function () { return exportBlob(type, S.quality, 0.95); }).then(function (blob) {
      var a = document.createElement("a"), url = URL.createObjectURL(blob);
      a.href = url; a.download = "bnb-" + S.tpl + "-" + fileStamp() + "." + type;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      toast("ডাউনলোড শুরু হয়েছে ✓");
    }).catch(function (e) { console.log(e); if (e && e.name === "SecurityError") taintMsg(); else toast("ডাউনলোড করা যায়নি — আবার চেষ্টা করুন; না হলে ‘স্ট্যান্ডার্ড’ সাইজ বেছে নিন"); });
  }
  function share() {
    fontsReady().then(function () { return exportBlob("png", 1, 1); }).then(function (blob) {
      var file = new File([blob], "bnb-" + S.tpl + ".png", { type: "image/png" });
      return navigator.share({ files: [file], text: els.caption.value });
    }).catch(function (e) { if (e && e.name !== "AbortError") { console.log(e); taintMsg(); } });
  }
  function blobToDataURL(b) {
    return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = rej; r.readAsDataURL(b); });
  }
  function thumbBlob() {
    return exportBlob("jpg", 1, 0.9).then(function (b) {
      return new Promise(function (res, rej) {
        var im = new Image(), u = URL.createObjectURL(b);
        im.onload = function () {
          var s = 640, c = document.createElement("canvas"); c.width = s; c.height = s;
          var side = Math.min(im.width, im.height), sy = (im.height - side) / 2;
          c.getContext("2d").drawImage(im, 0, sy, side, side, 0, 0, s, s);
          URL.revokeObjectURL(u);
          c.toBlob(function (tb) { tb ? res(tb) : rej(new Error("thumb")); }, "image/jpeg", 0.88);
        };
        im.onerror = rej; im.src = u;
      });
    });
  }
  function publish() {
    if (typeof uploadImageToDrive !== "function" || typeof landingData === "undefined" || typeof syncListToFirebase !== "function") { toast("সংবাদ সেভ করার সিস্টেম এখন চালু নেই — পেজ রিলোড করুন"); return; }
    var title = (els.pubTitle.value || "").trim();
    if (!title) { toast("সংবাদের শিরোনাম লিখুন"); return; }
    if (!window.confirm("এই পোস্টারটি “সংবাদ”-এ প্রকাশ করা হবে এবং পাবলিক সাইটে দেখা যাবে। এগিয়ে যাবেন?")) return;
    var btn = document.getElementById("pmPublish"), old = btn.innerHTML;
    btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> আপলোড হচ্ছে…';
    var stamp = Date.now(), thumbUrl = "";
    fontsReady().then(function () { return thumbBlob(); }).then(blobToDataURL).then(function (d) { return uploadImageToDrive(d, "news-thumb-" + stamp + ".jpg"); })
      .then(function (u) { thumbUrl = u; return exportBlob("jpg", 1, 0.92); }).then(blobToDataURL)
      .then(function (d) { return uploadImageToDrive(d, "news-poster-" + stamp + ".jpg"); })
      .then(function (fullUrl) {
        var item = {
          id: (typeof genId === "function" ? genId() : String(stamp)), title: title, content: els.caption.value || title,
          newsImage: thumbUrl, category: document.getElementById("pmPubCat").value,
          date: S.vals.date || todayISO(), reportImages: [fullUrl]
        };
        landingData.news = Array.isArray(landingData.news) ? landingData.news : [];
        landingData.news.unshift(item);
        syncListToFirebase("news", landingData.news);
        if (typeof renderNewsList === "function") renderNewsList();
        toast("সংবাদ প্রকাশ হয়েছে ✓ — “সংবাদ” ট্যাবে দেখুন");
      })
      .catch(function (e) { console.log("publish failed:", e); toast("আপলোড ব্যর্থ হয়েছে — ইন্টারনেট দেখে আবার চেষ্টা করুন"); })
      .then(function () { btn.disabled = false; btn.innerHTML = old; });
  }

  /* ---------- শুরু ---------- */
  applyTemplate("donor", true);
  resetHeadline();
  buildUI();
  loadLogo();
  scheduleRender();
  if (document.fonts) {
    fontsReady().then(scheduleRender);
    if (document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", scheduleRender);
    window.addEventListener("load", function () { fontsReady().then(scheduleRender); });
  }
  /* প্যানেল খুললে ফন্ট/ডোনার তালিকা হালনাগাদ */
  document.querySelectorAll('.navItem[data-panel="poster"]').forEach(function (b) {
    b.addEventListener("click", function () { refreshDonors(); fontsReady().then(scheduleRender); });
  });
  window.BNBPoster = { render: function (c, q) { render(c, q || 1); }, state: S, setTemplate: function (k) { applyTemplate(k); resetHeadline(); buildFields(); scheduleRender(); }, ready: fontsReady };
})();
