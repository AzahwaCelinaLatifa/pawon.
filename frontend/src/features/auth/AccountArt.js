import waves from '../../assets/page2/awal-gelombang-mobile.svg';
import wideWaves from '../../assets/page2/awal-gelombang-desktop.svg';
import invalidLines from '../../assets/page2/invalid-bingkai-mobile.svg';
import invalidWideLines from '../../assets/page2/invalid-bingkai-desktop.svg';
import adminLines from '../../assets/page2/admin-bingkai-mobile.svg';
import adminWideLines from '../../assets/page2/admin-bingkai-desktop.svg';
import inviteWideLines from '../../assets/page2/undangan-bingkai-desktop.svg';
import resetLines from '../../assets/page2/sandi-bingkai-mobile.svg';
import resetWideLines from '../../assets/page2/sandi-bingkai-desktop.svg';
import sentLines from '../../assets/page2/terkirim-bingkai-mobile.svg';
import sentWideLines from '../../assets/page2/terkirim-bingkai-desktop.svg';
import recoverLines from '../../assets/page2/pulihkan-bingkai-mobile.svg';
import recoverWideLines from '../../assets/page2/pulihkan-bingkai-desktop.svg';
import reset from '../../assets/page2/sandi-mobile.webp';
import resetWide from '../../assets/page2/sandi-desktop.webp';
import admin from '../../assets/page2/undangan-admin-mobile.webp';
import adminWide from '../../assets/page2/undangan-admin-desktop.webp';
import invite from '../../assets/page2/undangan-mobile.webp';
import inviteWide from '../../assets/page2/undangan-desktop.webp';
import recover from '../../assets/page2/pulihkan-mobile.webp';
import recoverWide from '../../assets/page2/pulihkan-desktop.webp';
import art2 from '../../assets/account/fc0c8f0e93f13d41.svg';
import art3 from '../../assets/account/603969726506995d.svg';
import art4 from '../../assets/imgGroup.svg';
import art5 from '../../assets/imgGroup1.svg';
import art6 from '../../assets/imgGroup2.svg';
import art7 from '../../assets/account/6aaa146361ed9b64.svg';
import art8 from '../../assets/account/cd46c4a994ddcec1.svg';
import art9 from '../../assets/account/c7db2cb5f2661ee4.svg';
import art10 from '../../assets/account/a7913067c4c172c4.svg';
import art11 from '../../assets/account/22a26341512a418e.svg';
import art12 from '../../assets/account/20f4814a9304ae00.svg';
import art13 from '../../assets/account/1ca5885116c62544.svg';
import art16 from '../../assets/account/5735be6ea3c6742f.svg';
import art17 from '../../assets/account/08e64fff2b37367a.svg';
import art18 from '../../assets/account/59a84532ff8c4d9c.svg';
import art19 from '../../assets/account/49b7e96ffb853b19.svg';
import art20 from '../../assets/account/231fa6823a428f56.svg';
import art21 from '../../assets/account/3ff40690f54df899.svg';
import art22 from '../../assets/account/44765946a0600258.svg';
import art23 from '../../assets/account/85187e7981d1f710.svg';
import art24 from '../../assets/account/aa3578491738692a.svg';
import art25 from '../../assets/account/a48448f9f2b51a76.svg';
import art26 from '../../assets/account/7d838f9224b4e4bd.svg';
import art27 from '../../assets/account/36f410e104fc2f04.svg';
import art28 from '../../assets/account/f9f71321402bb18d.svg';
import art30 from '../../assets/account/fad1fa252b0ab750.svg';
import art31 from '../../assets/account/6527d5ade5b6f693.svg';
import art32 from '../../assets/logout-mobile-Group.svg';
import art33 from '../../assets/logout-mobile-Group1.svg';
import art34 from '../../assets/logout-mobile-Group2.svg';
import art35 from '../../assets/logout-mobile-Group3.svg';
import art36 from '../../assets/logout-mobile-Group4.svg';
import art37 from '../../assets/account/a4af5f1ec9ba0dee.svg';
import art38 from '../../assets/account/93459ec0250e1baa.svg';
import art39 from '../../assets/logout-desktop-Group.svg';
import art40 from '../../assets/account/7b8d0a6bc0eaf898.svg';
import art41 from '../../assets/logout-desktop-Group2.svg';
import art42 from '../../assets/logout-desktop-Group3.svg';
import art43 from '../../assets/logout-desktop-Group4.svg';
import art45 from '../../assets/account/7641acf789cbf23d.svg';
import art46 from '../../assets/account/ec0e98f740c542d1.svg';
import art47 from '../../assets/account/d288cbf5bd6bd4c9.svg';
import art48 from '../../assets/account/4abebf8d4d9a19bf.svg';
import art49 from '../../assets/account/432580127ec811fd.svg';
import art50 from '../../assets/account/ff483e4d8cb2c48d.svg';
import art51 from '../../assets/account/3dbb21dbc3693e80.svg';
import art52 from '../../assets/account/6b70522424d48490.svg';
import art53 from '../../assets/account/10e98baf6dd212e1.svg';
import art54 from '../../assets/account/ea2dbb7d14189bb3.svg';
import art56 from '../../assets/account/ea9ef869c6d93b6d.svg';
import art57 from '../../assets/account/953f65d85bcf8861.svg';
import art58 from '../../assets/imgGroup3.svg';
import art59 from '../../assets/imgGroup5.svg';
import art60 from '../../assets/account/72600cfd5c33f40d.svg';
import art61 from '../../assets/account/0a7a981015a42de6.svg';
import art62 from '../../assets/account/6bab094780dc1028.svg';
import art63 from '../../assets/account/bd248d4e810db315.svg';
import art64 from '../../assets/account/35a40154cacbf2b5.svg';

// Shared Figma layers for the account screens. Artwork is selected per breakpoint.
export const accountArt = {
  recover: { image: recover, wide: recoverWide,
    mobile: { waves: [waves, recoverLines], mark: art2, word: art3, tiles: [art4, art5, art6, art7, art7, art8], watermark: [art9, art10, art11, art12, art13] },
    desktop: { waves: [wideWaves, recoverWideLines], mark: art16, word: art17, tiles: [art18, art19, art20, art21, art22, art23], watermark: [art24, art25, art26, art27, art28] },
  },
  sent: {
    mobile: { waves: [waves, sentLines], mark: art30, word: art31, tiles: [art32, art33, art34, art35, art36], watermark: [] },
    desktop: { waves: [wideWaves, sentWideLines], mark: art37, word: art38, tiles: [art39, art40, art41, art42, art43], watermark: [] },
  },
  reset: { image: reset, wide: resetWide,
    mobile: { waves: [waves, resetLines], mark: art45, word: art46, tiles: [art47, art48, art49, art50], watermark: [] },
    desktop: { waves: [wideWaves, resetWideLines], mark: art37, word: art38, tiles: [art51, art52, art53, art54], watermark: [] },
  },
  invite: { image: invite, wide: inviteWide,
    mobile: { waves: [waves, adminLines], mark: art56, word: art57, tiles: [art4, art5, art6, art58, art58, art59], watermark: [] },
    desktop: { waves: [wideWaves, inviteWideLines], mark: art60, word: art61, tiles: [art62, art63, art20, art21, art22, art64], watermark: [] },
  },
  admin: { image: admin, wide: adminWide,
    mobile: { waves: [waves, adminLines], mark: art56, word: art57, tiles: [art4, art5, art6, art58, art58, art59], watermark: [] },
    desktop: { waves: [wideWaves, adminWideLines], mark: art60, word: art61, tiles: [art62, art63, art20, art21, art22, art23], watermark: [] },
  },
  invalid: {
    mobile: { waves: [waves, invalidLines], mark: art2, word: art3, tiles: [art4, art5, art6, art7, art7, art8], watermark: [] },
    desktop: { waves: [wideWaves, invalidWideLines], mark: art60, word: art61, tiles: [art62, art63, art20, art21, art22, art64], watermark: [] },
  },
};


