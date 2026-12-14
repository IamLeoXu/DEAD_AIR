/* Requested workstation naming only. First-chapter story and CG stay in their own data. */
(() => {const D=window.InquiryData;D.version='2.1.2';for(const[id,title,en]of [['studio','录音室','STUDIO / 01'],['lobby','连线台','LINE DESK / 02'],['archive','核对台','CHECK DESK / 03']])Object.assign(D.scenes[id],{title,en});})();
