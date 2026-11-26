CS SECURE LOGIN — FULL PACKAGE (GitHub Pages + Google Sheets)
============================================================

මෙම version එකේ වෙබ් පිටුව GitHub Pages තුළත්, සියලුම login records ඔබගේ Google Drive හි Google Sheet එකකත් සුරැකේ. Firebase අවශ්‍ය නැත.

වැදගත්:
- මෙය Username + Full Name ඇතුළත් කර visit/login attempt එකක් සටහන් කරන පද්ධතියකි. එම තොරතුරු පමණක් සැබෑ පුද්ගල අනන්‍යතාව තහවුරු කරන්නේ නැත.
- මෙය වෙනත් වෙබ් අඩවියක රහස්‍ය දත්ත ආරක්ෂා කරන සැබෑ authentication system එකක් නොවේ.
- Admin code එක කිසිවිටෙක GitHub හි config.js තුළ නොදමන්න.

A. Google Sheet + Apps Script සකස් කිරීම
--------------------------------------
1. ඔබගේ Google Drive විවෘත කරන්න.
2. New > More > Google Apps Script තෝරන්න. (Standalone Apps Script project එකක් හදාගන්න.)
3. Code.gs හි තිබෙන සියලුම පරණ code මකා, මෙම ZIP එකේ Code.gs හි සම්පූර්ණ code එක paste කරන්න.
4. Save කරන්න.
5. Apps Script වම් පැත්තේ Project Settings (gear) > Script Properties වෙත යන්න.
6. Add script property:
      Property: ADMIN_CODE
      Value: ඔබම තෝරාගන්න අලුත් රහස් Admin code එකක්
   Screenshot වල පෙනුණු පැරණි code එක නැවත භාවිතා නොකරන්න.
7. Deploy > New deployment තෝරන්න.
8. Select type (gear) > Web app.
9. Execute as: Me
10. Who has access: Anyone
11. Deploy ඔබා Google permissions ඉල්ලූ විට ඔබගේ Google account එකෙන් Allow කරන්න.
12. ලැබෙන Web app URL එක /exec වලින් අවසන් විය යුතුය. එය copy කරගන්න.
13. Apps Script URL එක browser එකේ අලුත් tab එකක විවෘත කළ විට “CS Secure Login backend is running” කියලා පෙන්විය යුතුය.

Google Sheet එක පළමු login attempt එකේදී ස්වයංක්‍රීයව ඔබගේ Drive එකේ සාදයි. එහි නම:
CS Secure Login - Shared Login Records
Tab එක: Login Logs

B. GitHub Pages සකස් කිරීම
-------------------------
1. ZIP එක extract කරන්න.
2. සියලුම files (index.html, admin.html, app.js, admin.js, style.css, config.js, .nojekyll) ඔබගේ GitHub repository එකේ root folder එකට upload කරන්න.
3. config.js විවෘත කර SCRIPT_URL හි placeholder එක වෙනුවට Apps Script /exec URL එක paste කරන්න.
4. config.js හි ADMIN_USERNAME සහ ADMIN_FULLNAME ඔබගේ admin username සහ full name එකට ගැළපෙන ලෙස සකස් කරන්න. මේවා case-insensitive.
5. Save/Commit changes කරන්න.
6. GitHub repository > Settings > Pages තුළ Deploy from a branch, main, /(root) තෝරා Save කරන්න.
7. Pages URL එක විවෘත කර login page එක පරීක්ෂා කරන්න.

C. පරීක්ෂා කරන ආකාරය
--------------------
1. සාමාන්‍ය username + full name එකක් ඇතුළත් කර Next ඔබන්න. Request recorded පිටුව පෙන්විය යුතුය.
2. Google Drive හි CS Secure Login - Shared Login Records Sheet එක විවෘත කර Login Logs tab එකේ USER / RECORDED row එකක් තිබේද බලන්න.
3. Admin username + full name ඇතුළත් කර Next ඔබන්න. Admin verification පෙන්විය යුතුය.
4. වැරදි Admin code එකක් ඇතුළත් කරන්න. Verification failed පෙන්විය යුතු අතර Sheet එකේ ADMIN / ADMIN LOGIN FAILED සටහන් විය යුතුය.
5. නිවැරදි Admin code එක ඇතුළත් කළ විට Admin Panel එක විවෘත වී සියලුම shared records පෙන්විය යුතුය.
6. තවත් phone/PC එකකින් සාමාන්‍ය login එකක් කර Admin Panel එක Refresh කරන්න. අලුත් record එක පෙන්විය යුතුය.

D. අලුත් Code.gs එක දැම්මට පසු Deploy යාවත්කාලීන කිරීම
------------------------------------------------------
Code.gs වෙනස් කළ පසු Deploy > Manage deployments > Edit (pencil) > Version: New version > Deploy කරන්න.
URL එක වෙනස් නොවුණොත් config.js එක නැවත වෙනස් කිරීමට අවශ්‍ය නැත. New deployment එකක් සෑදුවොත් ලැබෙන අලුත් /exec URL එක config.js තුළ යාවත්කාලීන කරන්න.

E. වැදගත් ආරක්ෂක කරුණු
----------------------
- Apps Script Web App access එක Anyone වීම නිසා login record ලිවීම public endpoint එකක් හරහා සිදුවේ. Admin logs කියවීම සඳහා Admin code server-side පරීක්ෂා කරයි.
- Admin code එක අන් අයට නොදෙන්න. එය leak වුණොත් Script Properties තුළ අලුත් code එකක් දමා New version එක deploy කරන්න.
- Google Sheet එකේ Share settings ඔබට අවශ්‍ය අයට පමණක් දෙන්න; “Anyone with the link” ලෙස share නොකරන්න.
- Username/Full Name ලෙස user විසින් type කරන දේ පමණක් සටහන් වේ; ඒවා සත්‍ය අනන්‍යතාවයේ සාක්ෂි නොවේ.
