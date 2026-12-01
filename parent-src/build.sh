#!/bin/sh
# Builds the JDAC Parent page (main link) from these source files
cd "$(dirname "$0")"
echo "const PANEL_BUILD='$(date -u +%Y%m%d%H%M%S)';" > _ver.js
cat head3.html _ver.js core.js ui3.js hr.js contacts.js v4.js emp.js slip.js contacts2.js hike.js leave.js late.js pro.js camp.js metad.js meta.js gmeet.js split.js mwidget.js xlsxr.js audit.js live.js zen.js taskui.js setup.js comms.js wallet.js ui5.js jdw.js comms2.js comms3.js codash.js copanel.js bday.js misc2.js cobrand.js access.js mysal.js studio.js crmnav.js mepage.js workacc.js logseg.js hrui.js mobile.js mchat.js mcompact.js mmail2.js msocial.js mfix.js mcrm.js mtask2.js forms2.js mtask3.js mwa.js mfile.js mscore2.js mrole.js mtime.js wtime.js madsd.js mads.js mstud.js mjdw.js mtask4.js tbin.js tcal2.js hrfix.js acc3.js acc3m.js mpolish.js meetlog.js chatlist.js crmset.js cmhub.js crmdate.js wacamp.js crmpop.js cmjourney.js callcrm.js leadpanel.js crmdash.js crmfix2.js mcrm2.js mcrm3.js accfix.js tkcrm.js tkstage.js tkproj.js tkdash2.js tkform.js tkform2.js tkform3.js tkpjmem.js tkpjteams.js mtk.js tkdone.js crmstg.js tkbulk.js cmbulk.js crmabs.js cmnopop.js cmsrc.js tkwipe.js brand.js tkplan.js tksync.js tkmedia.js tkplan2.js tkfix.js appmode.js getapp.js ptr.js apklive.js attmark.js webver.js dash6.js > ../web/public/parent/index.html
echo '</script></body></html>' >> ../web/public/parent/index.html

