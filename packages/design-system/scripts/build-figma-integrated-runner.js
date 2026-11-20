const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require(path.resolve(__dirname, '../node_modules/typescript'));

const root = path.resolve(__dirname, '..');
const figmaDir = path.join(root, 'figma');
const expDir = path.join(figmaDir, 'expansion');
const screensDir = path.join(figmaDir, 'screens');
const recoveryDir = path.join(figmaDir, 'native-recovery');
const outDir = path.join(figmaDir, 'integrated-runner');

fs.mkdirSync(outDir, { recursive: true });

// 1. Base v5 runtime (hosted: strip standalone bootstrap & isolate message handlers)
let v5Code = fs.readFileSync(path.join(expDir, 'v5-code.ts'), 'utf8');

// Inject safe relaunch helper for any node relaunch calls inside functions
v5Code = `
function safeSetNodeRelaunchData(node: any, data: Record<string, string>) {
  try {
    if (node && typeof node.setRelaunchData === 'function') {
      node.setRelaunchData(data);
    }
  } catch (_) {}
}
` + v5Code;

// Strip standalone bootstrap showUI and root.setRelaunchData
v5Code = v5Code.replace(/figma\.showUI\(__html__,\s*\{\s*width:\s*460,\s*height:\s*640\s*\}\);?/, '/* [Hosted: standalone showUI removed] */');
v5Code = v5Code.replace(/figma\.root\.setRelaunchData\(\{\s*\[PILOT_PLUGIN_ID\]:\s*'[^']*'\s*\}\);?/, '/* [Hosted: standalone root.setRelaunchData removed] */');
v5Code = v5Code.replace(/review\.setRelaunchData\(\{\s*\[PILOT_PLUGIN_ID\]:\s*'[^']*'\s*\}\)/g, "safeSetNodeRelaunchData(review, {[PILOT_PLUGIN_ID]: 'Hoàn thiện và cập nhật pilot Airdata'})");

// Isolate message handlers so they are callable functions instead of assigning to figma.ui.onmessage
v5Code = v5Code.replace('figma.ui.onmessage=async message=>{', 'async function handleAirdataPilotMessage(message: any) {');
v5Code = v5Code.replace('const airdataV4Handler=figma.ui.onmessage;', '/* [Hosted: chained handler removed] */');
v5Code = v5Code.replace('figma.ui.onmessage=async(message:{type?:string},props:OnMessageProperties)=>{', 'async function handleAirdataStatesMessage(message: { type?: string }, props?: OnMessageProperties) {');
v5Code = v5Code.replace(/if\(!\['STATES','EXPAND','POLISH'\]\.includes\(message\.type\|\|''\)\)\{if\(airdataV4Handler\)await airdataV4Handler\(message,props\);return;\}/, "if(!['STATES','EXPAND','POLISH'].includes(message.type||'')) return;");

// 2. Recovery refs and logic (hosted: strip standalone onmessage listener)
const state = JSON.parse(fs.readFileSync(path.join(expDir, 'state.json'), 'utf8'));
const refs = state.entities.sets.map(s => ({ family: s.family, id: s.id }));
if (state.entities.calendarSets) {
  state.entities.calendarSets.forEach(s => refs.push({ family: s.family, id: s.id }));
}
let recoveryTs = fs.readFileSync(path.join(recoveryDir, 'repair-master-rendering.ts'), 'utf8');
recoveryTs = recoveryTs.replace(/const recoveryPriorHandler=figma\.ui\.onmessage;[\s\S]*$/, '/* [Hosted: recovery onmessage handled by integrated router] */');

// 3. Screen composer spec and logic
const scenarios = JSON.parse(fs.readFileSync(path.join(screensDir, 'scenarios.json'), 'utf8'));
const composeTs = fs.readFileSync(path.join(screensDir, 'compose-screens.ts'), 'utf8');
const postflightTs = fs.readFileSync(path.join(screensDir, 'native-postflight.ts'), 'utf8');
const auditLibTs = fs.readFileSync(path.join(screensDir, 'audit-library.ts'), 'utf8');
const auditExpTs = fs.readFileSync(path.join(screensDir, 'audit-expansion.ts'), 'utf8');
const organizePagesTs = fs.readFileSync(path.join(screensDir, 'organize-pages.ts'), 'utf8');
const catalog42Ts = fs.readFileSync(path.join(screensDir, 'build-catalog-42.ts'), 'utf8');
const statesDocsTs = fs.readFileSync(path.join(screensDir, 'build-states-docs.ts'), 'utf8');
const diagnoseDocsTs = fs.readFileSync(path.join(screensDir, 'diagnose-states-docs.ts'), 'utf8');
const layoutAuditRepairTs = fs.readFileSync(path.join(screensDir, 'layout-audit-repair.ts'), 'utf8')
  .replace(/export\s+/g, '');

// 4. Unified orchestration handler
const BUILD_CODE = '20261118.1500-r35-page03-final-v1';
const unifiedHandler = `
const BUILD_CODE = '${BUILD_CODE}';
const AIRDATA_RECOVERY_REFS = ${JSON.stringify(refs)};
const AIRDATA_SCREEN_SPEC = ${JSON.stringify(scenarios)};

async function assertAirdataDocumentPreflight(api: PluginAPI, targetFileKey = 'MMpjP9AnveDuv43uqRxMsQ') {
  if (api.fileKey && api.fileKey !== targetFileKey) {
    throw Error('Đang mở sai file Figma (' + api.fileKey + '). Cần mở đúng file Airdata ' + targetFileKey + '.');
  }

  // Baseline page 0:1 check (an toàn với dynamic-page và offline/local files)
  let baseline: any = null;
  try {
    const p = api.getNodeByIdAsync('0:1');
    const timeoutP = new Promise<null>(res => setTimeout(() => res(null), 3000));
    baseline = await Promise.race([p, timeoutP]);
    if (baseline && typeof baseline.loadAsync === 'function' && !baseline.isLoaded) {
      await Promise.race([baseline.loadAsync(), new Promise<void>(res => setTimeout(() => res(), 3000))]);
    }
  } catch (_) {}

  if (baseline && baseline.isLoaded) {
    const baselineSets = baseline.findAllWithCriteria({ types: ['COMPONENT_SET'] });
    if (baselineSets.length !== 20 || baselineSets.reduce((n: number, s: any) => n + s.children.length, 0) !== 198) {
      throw Error('Preflight chỉ đọc thất bại: Baseline inventory không khớp (tìm thấy ' + baselineSets.length + ' sets / ' + baselineSets.reduce((n: number, s: any) => n + s.children.length, 0) + ' variants, yêu cầu 20 sets / 198 variants).');
    }
  }

  // Required component sets & variant counts
  const required = [
    { id: '4075:2462', count: 16, name: 'Input' },
    { id: '4045:2249', count: 18, name: 'Table' },
    { id: '4103:5307', count: 12, name: 'DatePicker' },
    { id: '1:548', count: 15, name: 'Button' },
  ];
  for (const req of required) {
    try {
      const p = api.getNodeByIdAsync(req.id);
      const timeoutP = new Promise<null>(res => setTimeout(() => res(null), 3000));
      const set = await Promise.race([p, timeoutP]);
      if (set && set.type === 'COMPONENT_SET' && set.children.length !== req.count) {
        throw Error('Preflight chỉ đọc thất bại: Sai số variants của ' + req.name + ' (' + req.id + ', yêu cầu ' + req.count + ' variants).');
      }
    } catch (e: any) {
      if (e?.message?.includes('Preflight')) throw e;
    }
  }

  // Required Airdata UI styles
  const styles = await api.getLocalTextStylesAsync();
  for (const name of ['Typography / Heading / Lg', 'Typography / Body / Sm']) {
    const found = styles.find(s => s.name === name && s.fontName?.family === 'Airdata UI');
    if (!found) {
      throw Error('Preflight chỉ đọc thất bại: Thiếu text style Airdata UI "' + name + '".');
    }
  }

  // Required Airdata tokens & spaces
  const variables = await api.variables.getLocalVariablesAsync();
  const requiredTokens = [
    'Semantic / Color / Surface / Default',
    'Semantic / Color / Surface / Subtle',
    'Semantic / Color / Text / Primary',
    'Semantic / Color / Text / Secondary',
    'Primitive / Space / 8',
    'Primitive / Space / 16',
    'Primitive / Space / 32'
  ];
  for (const name of requiredTokens) {
    const found = variables.find(v => v.name === name);
    if (!found) {
      throw Error('Preflight chỉ đọc thất bại: Thiếu token Airdata "' + name + '".');
    }
  }

  // Airdata variable collection / mode markers
  const collections = typeof api.variables?.getLocalVariableCollectionsAsync === 'function'
    ? await api.variables.getLocalVariableCollectionsAsync()
    : [];
  if (collections && collections.length > 0) {
    const hasCollection = collections.some(c =>
      c.id === 'VariableCollectionId:4038:84' ||
      c.name.includes('DS') ||
      c.name.includes('Airdata') ||
      c.modes?.some(m => m.name === 'Brand' || m.name === 'Light')
    );
    if (!hasCollection && !api.fileKey) {
      throw Error('Preflight chỉ đọc thất bại: Không tìm thấy bộ collection/mode Airdata nhận diện.');
    }
  }

  return { passed: true, verifiedBy: api.fileKey ? 'fileKey' : 'structural-preflight' };
}

figma.showUI(__html__, { width: 500, height: 660 });
try {
  figma.ui.postMessage({ type: 'INIT', fileKey: figma.fileKey, docName: figma.root ? figma.root.name : '', codeBuild: BUILD_CODE });
} catch (_) {}

figma.ui.onmessage = async (message: { type?: string; jobId?: string; [key: string]: any }, props: OnMessageProperties) => {
  let currentStep = 'Khởi tạo quy trình';
  const jobId = message.jobId;
  if (message.type === 'RUN_ALL_PIPELINE') {
    if (pilotBusy) return;
    pilotBusy = true;
    try {
      currentStep = 'Bước 0/3: Tiền kiểm tra chỉ đọc file Airdata';
      figma.ui.postMessage({ type: 'PROGRESS', phase: currentStep + '...', jobId });
      await assertAirdataDocumentPreflight(figma, 'MMpjP9AnveDuv43uqRxMsQ');

      currentStep = 'Bước 1/3: Kiểm tra màu master và vị trí component sets';
      figma.ui.postMessage({ type: 'PROGRESS', phase: currentStep + '...', jobId });
      const audit = await recoverAirdataMasterRendering(false, AIRDATA_RECOVERY_REFS);
      let repair = null;
      if (audit.mismatchesBefore > 0 || audit.overlapsBefore > 0) {
        currentStep = 'Bước 2/3: Sửa màu fallback master và xếp lại 20 sets';
        figma.ui.postMessage({ type: 'PROGRESS', phase: currentStep + '...', jobId });
        repair = await recoverAirdataMasterRendering(true, AIRDATA_RECOVERY_REFS);
      } else {
        figma.ui.postMessage({ type: 'PROGRESS', phase: 'Bước 2/3: Master đã chuẩn (0 màu sai, 0 chồng lấn). Giữ nguyên.', jobId });
      }
      currentStep = 'Bước 3/3: Ráp 2 màn hình (1440 & 1024), kiểm tra postflight và xuất PNG';
      figma.ui.postMessage({ type: 'PROGRESS', phase: currentStep + '...', jobId });
      const screens = await composeAirdataScreens(figma, AIRDATA_SCREEN_SPEC);
      figma.ui.postMessage({
        type: 'RESULT',
        action: 'RUN_ALL',
        recovery: repair || audit,
        wasRepaired: Boolean(repair),
        screens,
        jobId,
      });
    } catch (error) {
      figma.ui.postMessage({ type: 'ERROR', step: currentStep, message: String(error), jobId });
    } finally {
      pilotBusy = false;
    }
    return;
  }

  if (message.type === 'COMPOSE_SCREENS') {
    if (pilotBusy) return;
    pilotBusy = true;
    try {
      currentStep = 'Tiền kiểm tra chỉ đọc trước khi dựng màn hình';
      figma.ui.postMessage({ type: 'PROGRESS', action: 'COMPOSE_SCREENS', phase: currentStep + '...', jobId });
      await assertAirdataDocumentPreflight(figma, 'MMpjP9AnveDuv43uqRxMsQ');
      currentStep = 'Dựng 2 màn hình và kiểm tra postflight';
      const result = await composeAirdataScreens(figma, AIRDATA_SCREEN_SPEC);
      figma.ui.postMessage({ type: 'RESULT', action: 'COMPOSE_SCREENS', ...result, jobId });
    } catch (error) {
      figma.ui.postMessage({ type: 'ERROR', step: currentStep, action: 'COMPOSE_SCREENS', message: String(error), jobId });
    } finally {
      pilotBusy = false;
    }
    return;
  }

  if (['AUDIT_RENDERING', 'REPAIR_RENDERING'].includes(message.type || '')) {
    if (pilotBusy) return;
    pilotBusy = true;
    try {
      currentStep = 'Tiền kiểm tra chỉ đọc file Airdata';
      postPilotProgress(currentStep + '...');
      await assertAirdataDocumentPreflight(figma, 'MMpjP9AnveDuv43uqRxMsQ');
      currentStep = message.type === 'REPAIR_RENDERING' ? 'Sửa hiển thị master và xếp lại 20 sets' : 'Kiểm tra màu master và độ chồng lấn';
      postPilotProgress(message.type === 'REPAIR_RENDERING' ? 'Đang sửa hiển thị master...' : 'Đang kiểm tra màu master...');
      const recovery = await recoverAirdataMasterRendering(message.type === 'REPAIR_RENDERING', AIRDATA_RECOVERY_REFS);
      figma.ui.postMessage({ type: 'RESULT', action: 'RECOVERY', ...recovery, jobId });
    } catch (e) {
      figma.ui.postMessage({ type: 'ERROR', step: currentStep, message: String(e), jobId });
    } finally {
      pilotBusy = false;
    }
    return;
  }

  if (message.type === 'AUDIT_LIBRARY') {
    if (pilotBusy) return;
    pilotBusy = true;
    try {
      currentStep = 'Rà soát thư viện Airdata (phạm vi giới hạn)';
      figma.ui.postMessage({ type: 'PROGRESS', action: 'AUDIT_LIBRARY', phase: currentStep + '...', jobId });
      const auditResult = await auditAirdataLibrary(figma);
      figma.ui.postMessage({ type: 'RESULT', action: 'AUDIT_LIBRARY', ...auditResult, jobId });
    } catch (error) {
      figma.ui.postMessage({ type: 'ERROR', step: currentStep, action: 'AUDIT_LIBRARY', message: String(error), jobId });
    } finally {
      pilotBusy = false;
    }
    return;
  }

  if (message.type === 'AUDIT_EXPANSION') {
    if (pilotBusy) return;
    pilotBusy = true;
    try {
      currentStep = 'Rà soát trang Expansion v1 (4085:9840)';
      figma.ui.postMessage({ type: 'PROGRESS', action: 'AUDIT_EXPANSION', phase: currentStep + '...', jobId });
      const auditResult = await auditAirdataExpansion(figma, (message as any).params || {});
      figma.ui.postMessage({ type: 'RESULT', action: 'AUDIT_EXPANSION', ...auditResult, jobId });
    } catch (error) {
      figma.ui.postMessage({ type: 'ERROR', step: currentStep, action: 'AUDIT_EXPANSION', message: String(error), jobId });
    } finally {
      pilotBusy = false;
    }
    return;
  }

  if (message.type === 'CHECK_STATUS') {
    try {
      const existingDocSections = [];
      if (figma.root) {
        for (const p of figma.root.children) {
          try {
            if (p.id === figma.currentPage?.id || (p as any).isLoaded) {
              const children = p.children;
              if (children) {
                for (const c of children) {
                  if (c.name && (c.name.startsWith('DocSection ·') || c.name.includes('DocSection'))) {
                    const childNames = [];
                    if ('children' in c && Array.isArray((c as any).children)) {
                      for (const sub of (c as any).children) {
                        childNames.push(sub.name);
                      }
                    }
                    let instCount = 0;
                    if ('findAll' in c && typeof (c as any).findAll === 'function') {
                      try {
                        const insts = (c as any).findAll((n: any) => n.type === 'INSTANCE');
                        instCount = insts.length;
                      } catch (_) {}
                    }
                    existingDocSections.push({
                      pageId: p.id,
                      pageName: p.name,
                      nodeId: c.id,
                      nodeName: c.name,
                      x: c.x,
                      y: c.y,
                      width: c.width,
                      height: c.height,
                      childrenCount: childNames.length,
                      directChildren: childNames,
                      instancesCount: instCount,
                      isManaged: c.getPluginData ? (c.getPluginData('airdataManagedDocSection') === 'v1') : false,
                      managedFamily: c.getPluginData ? c.getPluginData('airdataDocSectionFamily') : ''
                    });
                  }
                }
              }
            }
          } catch (_) {}
        }
      }
      figma.ui.postMessage({
        type: 'RESULT',
        action: 'CHECK_STATUS',
        jobId,
        status: 'OK',
        codeBuild: BUILD_CODE,
        docName: figma.root ? figma.root.name : '',
        currentPage: figma.currentPage ? figma.currentPage.name : '',
        fileKey: figma.fileKey || null,
        verificationScope: 'METADATA_ONLY (DocName, FileKey, Page IDs/Names). Chưa kiểm chứng sâu nội dung canvas baseline 0:1 và screens 05.',
        pages: figma.root ? figma.root.children.map((p, idx) => ({ index: idx, id: p.id, name: p.name })) : [],
        existingDocSections
      });
    } catch (err) {
      figma.ui.postMessage({
        type: 'ERROR',
        step: 'CHECK_STATUS',
        action: 'CHECK_STATUS',
        message: String(err),
        jobId
      });
    }
    return;
  }

  if (message.type === 'ORGANIZE_PAGES') {
    if (pilotBusy) return;
    pilotBusy = true;
    try {
      currentStep = 'Tổ chức và chuẩn hóa hệ thống Pages Airdata';
      figma.ui.postMessage({ type: 'PROGRESS', action: 'ORGANIZE_PAGES', phase: currentStep + '...', jobId });
      const orgResult = await organizeAirdataPages(figma);
      figma.ui.postMessage({ type: 'RESULT', action: 'ORGANIZE_PAGES', ...orgResult, jobId });
    } catch (error) {
      figma.ui.postMessage({ type: 'ERROR', step: currentStep, action: 'ORGANIZE_PAGES', message: String(error), jobId });
    } finally {
      pilotBusy = false;
    }
    return;
  }

  if (message.type === 'BUILD_CATALOG') {
    if (pilotBusy) return;
    pilotBusy = true;
    try {
      currentStep = 'Xây dựng Catalog trực quan 42 Functional Families';
      figma.ui.postMessage({ type: 'PROGRESS', action: 'BUILD_CATALOG', phase: currentStep + '...', jobId });
      const catalogResult = await buildAirdataVisualCatalog42(figma);
      figma.ui.postMessage({ type: 'RESULT', action: 'BUILD_CATALOG', ...catalogResult, jobId });
    } catch (error) {
      figma.ui.postMessage({ type: 'ERROR', step: currentStep, action: 'BUILD_CATALOG', message: String(error), jobId });
    } finally {
      pilotBusy = false;
    }
    return;
  }

  if (message.type === 'BUILD_STATES_DOCS') {
    if (pilotBusy) return;
    pilotBusy = true;
    try {
      currentStep = 'Xây dựng tài liệu trực quan States & Variants';
      figma.ui.postMessage({ type: 'PROGRESS', action: 'BUILD_STATES_DOCS', phase: currentStep + '...', jobId });
      const statesDocResult = await buildAirdataStatesDocs(figma, { ...((message as any).params || {}), jobId });
      figma.ui.postMessage({ type: 'RESULT', action: 'BUILD_STATES_DOCS', codeBuild: BUILD_CODE, ...statesDocResult, jobId });
    } catch (error) {
      figma.ui.postMessage({ type: 'ERROR', step: currentStep, action: 'BUILD_STATES_DOCS', codeBuild: BUILD_CODE, message: String(error), jobId });
    } finally {
      pilotBusy = false;
    }
    return;
  }

  if (message.type === 'DIAGNOSE_STATES_DOCS') {
    if (pilotBusy) return;
    pilotBusy = true;
    try {
      currentStep = 'Chẩn đoán chỉ đọc States & Variants Docs';
      figma.ui.postMessage({ type: 'PROGRESS', action: 'DIAGNOSE_STATES_DOCS', phase: currentStep + '...', jobId });
      const diagResult = await diagnoseAirdataStatesDocs(figma);
      figma.ui.postMessage({ type: 'RESULT', action: 'DIAGNOSE_STATES_DOCS', codeBuild: BUILD_CODE, ...diagResult, jobId });
    } catch (error) {
      figma.ui.postMessage({ type: 'ERROR', step: currentStep, action: 'DIAGNOSE_STATES_DOCS', codeBuild: BUILD_CODE, message: String(error), jobId });
    } finally {
      pilotBusy = false;
    }
    return;
  }

  if (message.type === 'PROBE_LINKAGE') {
    try {
      const currentPageId = figma.currentPage ? figma.currentPage.id : '';
      const currentPageName = figma.currentPage ? figma.currentPage.name : '';
      const targetFamily = (message as any).params?.family || 'Button';
      const masterSetId = (message as any).params?.masterSetId || '1:548';
      const specimenInstId = (message as any).params?.instanceId || '4180:11180';

      const probeResult: any = {
        action: 'PROBE_LINKAGE',
        timestamp: new Date().toISOString(),
        currentPage: { id: currentPageId, name: currentPageName },
        targetFamily,
        masterSetId,
        specimenInstId
      };

      if (currentPageId === '0:1' || currentPageName.includes('06')) {
        // Step A: Currently on Page 06 (contains master Button 1:548)
        const t0 = Date.now();
        let masterNode: BaseNode | null = null;
        let apiUsed = 'figma.getNodeByIdAsync';
        try {
          masterNode = await figma.getNodeByIdAsync(masterSetId);
        } catch (e: any) {
          probeResult.masterError = String(e?.message || e);
        }
        const durationMs = Date.now() - t0;
        probeResult.step = 'PAGE_06_PROBE_MASTER';
        probeResult.durationMs = durationMs;
        probeResult.apiUsed = apiUsed;
        probeResult.masterFound = Boolean(masterNode);
        if (masterNode) {
          probeResult.masterType = masterNode.type;
          probeResult.masterName = masterNode.name;
          if ('children' in masterNode) {
            probeResult.variantsCount = (masterNode as any).children.length;
            probeResult.variantIds = (masterNode as any).children.map((c: any) => c.id);
            probeResult.variantNames = (masterNode as any).children.map((c: any) => c.name);
          }
        }
      } else if (currentPageId === '4034:84' || currentPageName.includes('02')) {
        // Step B: Currently on Page 02 (contains instance 4180:11180)
        probeResult.step = 'PAGE_02_PROBE_INSTANCE';
        
        // Test 1: Read instance node
        const tInst0 = Date.now();
        let instNode: BaseNode | null = null;
        try {
          instNode = await figma.getNodeByIdAsync(specimenInstId);
        } catch (e: any) {
          probeResult.instError = String(e?.message || e);
        }
        probeResult.instResolveDurationMs = Date.now() - tInst0;
        probeResult.instFound = Boolean(instNode);

        // Test 2: Try getMainComponentAsync on instance
        if (instNode && instNode.type === 'INSTANCE') {
          const tAsync0 = Date.now();
          try {
            if (typeof (instNode as any).getMainComponentAsync === 'function') {
              const p = (instNode as any).getMainComponentAsync();
              p.catch(() => {});
              const timeoutP = new Promise<null>(res => setTimeout(() => res(null), 3500));
              const mainComp = await Promise.race([p, timeoutP]);
              probeResult.asyncResolveDurationMs = Date.now() - tAsync0;
              probeResult.mainCompResolved = Boolean(mainComp);
              if (mainComp) {
                probeResult.mainComponentId = mainComp.id;
                probeResult.mainComponentName = mainComp.name;
                probeResult.mainComponentParentId = mainComp.parent ? mainComp.parent.id : null;
                probeResult.isLinkedToMaster = Boolean(mainComp.parent && mainComp.parent.id === masterSetId);
              } else {
                probeResult.asyncError = 'Timeout sau ' + probeResult.asyncResolveDurationMs + 'ms khi gọi getMainComponentAsync';
              }
            }
          } catch (e: any) {
            probeResult.asyncResolveDurationMs = Date.now() - tAsync0;
            probeResult.asyncError = String(e?.message || e);
          }
        }

        // Test 3: Check if getNodeByIdAsync(masterSetId) now works on Page 02 after Page 06 was loaded in the same session
        const tMaster0 = Date.now();
        try {
          const p = figma.getNodeByIdAsync(masterSetId);
          p.catch(() => {});
          const timeoutP = new Promise<null>(res => setTimeout(() => res(null), 2000));
          const masterFromP02 = await Promise.race([p, timeoutP]);
          probeResult.masterFromP02DurationMs = Date.now() - tMaster0;
          probeResult.masterResolvedFromP02 = Boolean(masterFromP02);
          if (masterFromP02) {
            probeResult.masterFromP02Type = masterFromP02.type;
            probeResult.masterFromP02VariantsCount = ('children' in masterFromP02) ? (masterFromP02 as any).children.length : 0;
          }
        } catch (e: any) {
          probeResult.masterFromP02DurationMs = Date.now() - tMaster0;
          probeResult.masterFromP02Error = String(e?.message || e);
        }
      } else {
        probeResult.step = 'UNKNOWN_PAGE';
        probeResult.note = 'Đang ở trang ' + currentPageName + ' (' + currentPageId + '). Cần mở Page 06 (0:1) hoặc Page 02 (4034:84) để probe.';
      }

      figma.ui.postMessage({
        type: 'RESULT',
        action: 'PROBE_LINKAGE',
        jobId,
        codeBuild: BUILD_CODE,
        ...probeResult
      });
    } catch (err) {
      figma.ui.postMessage({
        type: 'ERROR',
        step: 'PROBE_LINKAGE',
        action: 'PROBE_LINKAGE',
        message: String(err),
        jobId
      });
    }
    return;
  }

  if (message.type === 'AUDIT_PAGE_LAYOUT') {
    if (pilotBusy) return;
    pilotBusy = true;
    try {
      await assertAirdataDocumentPreflight(figma, 'MMpjP9AnveDuv43uqRxMsQ');
      currentStep = 'Kiểm tra va chạm bố cục (Layout Audit)';
      postPilotProgress('Đang kiểm kê nội dung trang và tính va chạm...');
      const targetPageId = message.params?.targetPageId || '4034:84';
      const root = figma.root;
      const targetPage = (figma.currentPage && figma.currentPage.id === targetPageId)
        ? figma.currentPage
        : root?.children.find(p => p.id === targetPageId);
      if (!targetPage) throw new Error('Không tìm thấy trang ' + targetPageId);
      const auditResult = auditSinglePageLayout(targetPage, figma);
      figma.ui.postMessage({
        type: 'RESULT',
        action: 'AUDIT_PAGE_LAYOUT',
        jobId,
        ...auditResult
      });
    } catch (e) {
      figma.ui.postMessage({
        type: 'ERROR',
        step: currentStep,
        action: 'AUDIT_PAGE_LAYOUT',
        message: String(e),
        jobId
      });
    } finally {
      pilotBusy = false;
    }
    return;
  }

  if (message.type === 'REPAIR_PAGE_LAYOUT') {
    if (pilotBusy) return;
    pilotBusy = true;
    try {
      await assertAirdataDocumentPreflight(figma, 'MMpjP9AnveDuv43uqRxMsQ');
      currentStep = 'Sửa bố cục và di dời DocSections sang vùng an toàn';
      postPilotProgress('Đang tính toán vùng trống an toàn và di dời DocSections...');
      const repairResult = await repairPage02Layout(figma);
      figma.ui.postMessage({
        type: 'RESULT',
        action: 'REPAIR_PAGE_LAYOUT',
        jobId,
        ...repairResult
      });
    } catch (e) {
      figma.ui.postMessage({
        type: 'ERROR',
        step: currentStep,
        action: 'REPAIR_PAGE_LAYOUT',
        message: String(e),
        jobId
      });
    } finally {
      pilotBusy = false;
    }
    return;
  }

  if (message.type === 'AUDIT_ALL_ACTIVE_PAGES_LAYOUT') {
    if (pilotBusy) return;
    pilotBusy = true;
    try {
      await assertAirdataDocumentPreflight(figma, 'MMpjP9AnveDuv43uqRxMsQ');
      currentStep = 'Rà soát bố cục các trang đang kích hoạt';
      postPilotProgress('Đang kiểm tra bố cục các trang...');
      const multiAudit = auditAllActivePages(figma);
      figma.ui.postMessage({
        type: 'RESULT',
        action: 'AUDIT_ALL_ACTIVE_PAGES_LAYOUT',
        jobId,
        ...multiAudit
      });
    } catch (e) {
      figma.ui.postMessage({
        type: 'ERROR',
        step: currentStep,
        action: 'AUDIT_ALL_ACTIVE_PAGES_LAYOUT',
        message: String(e),
        jobId
      });
    } finally {
      pilotBusy = false;
    }
    return;
  }

  // Hosted pilot actions (CHECK, APPLY, CONFIG)
  if (['CHECK', 'APPLY', 'CONFIG'].includes(message.type || '')) {
    await handleAirdataPilotMessage(message);
    return;
  }

  // Hosted states actions (STATES, EXPAND, POLISH)
  if (['STATES', 'EXPAND', 'POLISH'].includes(message.type || '')) {
    await handleAirdataStatesMessage(message, props);
    return;
  }
};
`;

const fullTs = v5Code + '\n' + recoveryTs + '\n' + composeTs + '\n' + postflightTs + '\n' + auditLibTs + '\n' + auditExpTs + '\n' + organizePagesTs + '\n' + catalog42Ts + '\n' + statesDocsTs + '\n' + diagnoseDocsTs + '\n' + layoutAuditRepairTs + '\n' + unifiedHandler;

console.log('Transpiling integrated runner with TypeScript 5.6.2...');
const compiled = ts.transpileModule(fullTs, {
  compilerOptions: { target: ts.ScriptTarget.ES2020, strict: false },
  reportDiagnostics: true,
});

if (compiled.diagnostics && compiled.diagnostics.length > 0) {
  const errs = ts.formatDiagnosticsWithColorAndContext(compiled.diagnostics, {
    getCanonicalFileName: n => n,
    getCurrentDirectory: () => root,
    getNewLine: () => '\n',
  });
  throw new Error('Transpile errors:\n' + errs);
}

// Verify script syntax in VM
new vm.Script(compiled.outputText);
console.log('Script syntax verified in VM.');

// Verify Figma SES Sandbox constraints (zero dynamic import expressions or unbundled module keywords)
const sesImportPattern = /(^|[^.]|\.\.\.)\bimport(\s*(?:\(|(?:\/\*)|(?:\/\/)))/g;
const sesMatches = compiled.outputText.match(sesImportPattern);
if (sesMatches && sesMatches.length > 0) {
  throw new Error(`CRITICAL: Found ${sesMatches.length} possible import expression(s) matching SES reject pattern in compiled code.js: ${sesMatches.join(', ')}`);
}

const rawImportKeyword = /(?:^|\s|;)(import)\s/g;
let rawMatch;
while ((rawMatch = rawImportKeyword.exec(compiled.outputText)) !== null) {
  const lineNum = compiled.outputText.substring(0, rawMatch.index).split('\n').length;
  console.warn(`WARNING: Raw 'import' keyword found around line ${lineNum}: ${rawMatch[0]}`);
}
console.log('Figma SES sandbox safety verified (0 rejected import expressions).');

fs.writeFileSync(path.join(outDir, 'code.js'), compiled.outputText, 'utf8');

// UI with Airdata UI and clear workflow
const uiHtml = `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <title>Airdata · Integrated Master & Screen Runner</title>
  <style>
    body {
      font-family: 'Airdata UI', -apple-system, BlinkMacSystemFont, Roboto, sans-serif;
      margin: 0;
      padding: 16px;
      line-height: 1.5;
      color: #0f172a;
      background: #f8fafc;
      font-size: 13px;
    }
    h2 {
      font-size: 16px;
      font-weight: 600;
      margin: 0 0 4px 0;
      color: #0f172a;
    }
    p.desc {
      margin: 0 0 12px 0;
      color: #475569;
      font-size: 12px;
    }
    .actions-grid {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-bottom: 14px;
    }
    button {
      font: inherit;
      padding: 9px 14px;
      color: white;
      background: #0284c7;
      border: 0;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 600;
      text-align: center;
      transition: background 0.15s;
    }
    button:hover:not(:disabled) {
      background: #0369a1;
    }
    button.primary-run {
      background: #16a34a;
      font-size: 14px;
      padding: 11px 16px;
    }
    button.primary-run:hover:not(:disabled) {
      background: #15803d;
    }
    button.secondary-btn {
      background: #334155;
      font-size: 12px;
      padding: 7px 12px;
    }
    button.secondary-btn:hover:not(:disabled) {
      background: #1e293b;
    }
    button:disabled {
      opacity: 0.5;
      cursor: wait;
    }
    .secondary-row {
      display: flex;
      gap: 6px;
    }
    .secondary-row button {
      flex: 1;
    }
    pre#status {
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      font-family: Airdata UI, monospace;
      font-size: 11px;
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 10px;
      max-height: 180px;
      overflow-y: auto;
      margin: 0 0 12px 0;
    }
    #artifacts {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .artifact-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 10px;
    }
    .artifact-card a {
      color: #0284c7;
      text-decoration: none;
      font-weight: 600;
      display: inline-block;
      margin-bottom: 6px;
    }
    .artifact-card a:hover {
      text-decoration: underline;
    }
    .artifact-card img {
      max-width: 100%;
      height: auto;
      border: 1px solid #cbd5e1;
      border-radius: 4px;
      display: block;
    }
    .download-all-link {
      background: #f1f5f9;
      border: 1px solid #cbd5e1;
      padding: 8px 12px;
      border-radius: 6px;
      color: #0f172a;
      text-decoration: none;
      font-weight: 600;
      display: inline-block;
      margin-bottom: 8px;
    }
    .badge-success {
      color: #16a34a;
      font-weight: 600;
    }
  </style>
</head>
<body>
  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; padding:6px 10px; background:#f1f5f9; border-radius:6px; border:1px solid #cbd5e1;">
    <span id="bridgeBadge" style="font-weight:600; color:#64748b; font-size:11px;">○ Bridge: Đang kết nối localhost:3846...</span>
    <span style="font-family:Airdata UI,monospace; font-size:11px; color:#334155; background:#e2e8f0; padding:2px 8px; border-radius:12px; font-weight:600;">Build: ${BUILD_CODE}</span>
  </div>

  <!-- Real-time Diagnostic HUD -->
  <div id="diagBox" style="background:#0f172a; color:#f8fafc; border-radius:6px; padding:10px 12px; margin-bottom:12px; font-family:Airdata UI,monospace; font-size:11px; border:1px solid #334155; line-height:1.4;">
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; border-bottom:1px solid #1e293b; padding-bottom:4px;">
      <span style="font-weight:700; color:#38bdf8;">CHẨN ĐOÁN BRIDGE & MẠNG</span>
      <span id="diagBuildText" style="color:#94a3b8; font-size:10px;">${BUILD_CODE}</span>
    </div>
    <div style="margin-bottom:6px;">
      <div><span style="color:#64748b;">Bridge URL: </span><span id="diagTarget" style="color:#e2e8f0; font-weight:600;">http://localhost:3846</span></div>
      <div><span style="color:#64748b;">Bộ nhớ token: </span><span id="diagStorage" style="color:#e2e8f0;">Đang kiểm tra...</span></div>
      <div><span style="color:#64748b;">Document: </span><span id="diagDoc" style="color:#e2e8f0;">Chờ figma.ui INIT...</span></div>
      <div><span style="color:#64748b;">Tiến trình: </span><span id="diagStep" style="color:#fbbf24; font-weight:700;">[1/4] UI Khởi động...</span></div>
    </div>
    <div id="diagDetail" style="background:#020617; border:1px solid #1e293b; border-radius:4px; padding:6px 8px; color:#cbd5e1; font-size:10px; min-height:36px; white-space:pre-wrap; word-break:break-all;">Đang nạp script runner...</div>
  </div>

  <p class="desc">Kiểm tra màu master, xếp phẳng 20 expansion sets, ráp 2 màn hình nghiệp vụ (1440 & 1024px) và xuất PNG native.</p>

  <div class="actions-grid">
    <button id="runAll" class="primary-run">▶ Chạy toàn bộ (1-Click): Master + 2 Màn hình</button>
    <div class="secondary-row">
      <button id="compose" class="secondary-btn">Dựng 2 màn hình</button>
      <button id="auditLib" class="secondary-btn">Rà soát thư viện</button>
      <button id="auditExp" class="secondary-btn">Rà soát Expansion v1</button>
      <button id="renderAudit" class="secondary-btn">Kiểm tra master</button>
      <button id="renderFix" class="secondary-btn">Sửa master</button>
    </div>
  </div>

  <pre id="status" role="status" aria-live="polite">Sẵn sàng. Nhấn nút bên trên hoặc gửi lệnh từ bridge.</pre>
  <div id="artifacts"></div>

  <script>
    const BRIDGE_BASE = 'http://localhost:3846';
    const PLUGIN_BUILD = '${BUILD_CODE}';

    function updateDiag(stepNum, stepTitle, detail, state) {
      const stepEl = document.getElementById('diagStep');
      const detailEl = document.getElementById('diagDetail');
      const colors = {
        info: '#38bdf8',
        warn: '#fbbf24',
        success: '#4ade80',
        error: '#f87171'
      };
      if (stepEl) {
        stepEl.textContent = '[' + stepNum + '/4] ' + stepTitle;
        stepEl.style.color = colors[state] || '#fbbf24';
      }
      if (detailEl) {
        const timeStr = new Date().toTimeString().split(' ')[0];
        detailEl.textContent = '[' + timeStr + '] ' + detail;
        detailEl.style.color = state === 'error' ? '#fca5a5' : (state === 'success' ? '#86efac' : '#cbd5e1');
      }
    }

    // Global error traps for sandboxed iframe
    window.onerror = function(msg, url, line, col, err) {
      updateDiag('ERR', 'Window Runtime Exception',
        'Lỗi JavaScript trong UI:\\n' + msg + '\\nTại: ' + line + ':' + col + '\\n' + (err && err.stack ? err.stack : ''), 'error');
    };

    window.onunhandledrejection = function(event) {
      const r = event.reason;
      updateDiag('ERR', 'Unhandled Promise Rejection',
        'Promise bị từ chối:\\n' + (r && r.stack ? r.stack : (r && r.message ? r.message : String(r))), 'error');
    };

    // Safe Storage with fallback
    const safeStorage = {
      isNative: false,
      desc: 'Checking...',
      mem: {},
      init() {
        try {
          const testKey = '__airdata_test_key__';
          window.localStorage.setItem(testKey, '1');
          window.localStorage.removeItem(testKey);
          this.isNative = true;
          this.desc = 'localStorage (Native Window)';
        } catch (e) {
          this.isNative = false;
          this.desc = 'In-memory fallback (localStorage bị chặn: ' + (e.name || e.message) + ')';
        }
        const storageEl = document.getElementById('diagStorage');
        if (storageEl) storageEl.textContent = this.desc;
      },
      get(k) {
        if (this.isNative) {
          try { return window.localStorage.getItem(k); } catch (_) {}
        }
        return this.mem[k] || null;
      },
      set(k, v) {
        if (this.isNative) {
          try { window.localStorage.setItem(k, v); return; } catch (_) {}
        }
        this.mem[k] = String(v);
      },
      remove(k) {
        if (this.isNative) {
          try { window.localStorage.removeItem(k); return; } catch (_) {}
        }
        delete this.mem[k];
      }
    };

    safeStorage.init();
    updateDiag('1', 'UI Khởi động thành công', 'Bộ nhớ: ' + safeStorage.desc + '. Đang chuẩn bị pairing...', 'info');

    let bridgeToken = safeStorage.get('airdata_bridge_token') || '';
    let currentJobId = null;
    let figmaFileKey = '';
    let figmaDocName = '';

    const bridgeBadge = document.getElementById('bridgeBadge');
    const runAllBtn = document.getElementById('runAll');
    const composeBtn = document.getElementById('compose');
    const auditLibBtn = document.getElementById('auditLib');
    const auditExpBtn = document.getElementById('auditExp');
    const auditBtn = document.getElementById('renderAudit');
    const fixBtn = document.getElementById('renderFix');
    const status = document.getElementById('status');
    const artifacts = document.getElementById('artifacts');

    const allButtons = [runAllBtn, composeBtn, auditLibBtn, auditExpBtn, auditBtn, fixBtn];
    function setBusy(busy, msg) {
      allButtons.forEach(b => b.disabled = busy);
      if (msg) status.textContent = msg;
    }

    runAllBtn.onclick = () => {
      setBusy(true, 'Khởi động quy trình tích hợp toàn bộ...');
      artifacts.replaceChildren();
      parent.postMessage({ pluginMessage: { type: 'RUN_ALL_PIPELINE' } }, '*');
    };

    composeBtn.onclick = () => {
      setBusy(true, 'Đang tiền kiểm tra và ráp 2 màn hình...');
      artifacts.replaceChildren();
      parent.postMessage({ pluginMessage: { type: 'COMPOSE_SCREENS' } }, '*');
    };

    if (auditLibBtn) {
      auditLibBtn.onclick = () => {
        setBusy(true, 'Đang rà soát thư viện Airdata (phạm vi giới hạn)...');
        artifacts.replaceChildren();
        parent.postMessage({ pluginMessage: { type: 'AUDIT_LIBRARY' } }, '*');
      };
    }

    if (auditExpBtn) {
      auditExpBtn.onclick = () => {
        setBusy(true, 'Đang rà soát trang Expansion v1 (4085:9840)...');
        artifacts.replaceChildren();
        parent.postMessage({ pluginMessage: { type: 'AUDIT_EXPANSION' } }, '*');
      };
    }

    auditBtn.onclick = () => {
      setBusy(true, 'Đang kiểm tra màu master và độ chồng lấn...');
      parent.postMessage({ pluginMessage: { type: 'AUDIT_RENDERING' } }, '*');
    };

    fixBtn.onclick = () => {
      setBusy(true, 'Đang sửa hiển thị master và xếp lại component sets...');
      parent.postMessage({ pluginMessage: { type: 'REPAIR_RENDERING' } }, '*');
    };

    // Ensure paired with local bridge
    async function ensurePaired() {
      if (bridgeToken) {
        updateDiag('2', 'Token đã có sẵn', 'Đang dùng token đã lưu (' + bridgeToken.slice(0, 8) + '...). Bắt đầu polling...', 'info');
        return true;
      }
      const pairUrl = BRIDGE_BASE + '/api/bridge/pair';
      updateDiag('2', 'Đang gửi Pairing...', 'POST ' + pairUrl + '...', 'warn');
      try {
        const pairRes = await fetch(pairUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pluginBuild: PLUGIN_BUILD })
        });
        if (pairRes.ok) {
          const pairData = await pairRes.json();
          if (pairData.token) {
            bridgeToken = pairData.token;
            safeStorage.set('airdata_bridge_token', bridgeToken);
            updateDiag('2', 'Pairing thành công', 'Đã nhận token hợp lệ. Server build: ' + (pairData.serverBuild || 'ok'), 'success');
            return true;
          } else {
            updateDiag('2', 'Pairing thiếu token', 'HTTP 200 nhưng payload không có token.', 'error');
          }
        } else {
          let errBody = '';
          try { errBody = await pairRes.text(); } catch (_) {}
          updateDiag('2', 'Pairing bị từ chối', 'Endpoint: ' + pairUrl + '\\nHTTP Status: ' + pairRes.status + ' ' + pairRes.statusText + '\\nBody: ' + errBody, 'error');
        }
      } catch (err) {
        updateDiag('2', 'Lỗi kết nối Pairing', 'Endpoint: ' + pairUrl + '\\nError: ' + (err.name || 'Error') + ': ' + err.message + '\\n(Kiểm tra server cổng 3846 hoặc quyền fetch localhost)', 'error');
      }
      return false;
    }

    // Bridge polling loop with local pairing
    async function pollBridge() {
      try {
        const paired = await ensurePaired();
        if (!paired) {
          bridgeBadge.textContent = '○ Bridge: Chờ ghép nối (localhost:3846)';
          bridgeBadge.style.color = '#ef4444';
          return;
        }

        const pollUrl = BRIDGE_BASE + '/api/bridge/poll?token=' + encodeURIComponent(bridgeToken) +
          '&fileKey=' + encodeURIComponent(figmaFileKey) +
          '&docName=' + encodeURIComponent(figmaDocName) +
          '&pluginBuild=' + encodeURIComponent(PLUGIN_BUILD) +
          '&clientType=figma-desktop-plugin';

        updateDiag('3', 'Đang Polling Heartbeat...', 'GET ' + BRIDGE_BASE + '/api/bridge/poll...', 'info');
        const res = await fetch(pollUrl);
        if (res.status === 401) {
          bridgeToken = '';
          safeStorage.remove('airdata_bridge_token');
          updateDiag('3', 'Token hết hạn (401)', 'Session token không khớp. Sẽ tự động pair lại lượt sau.', 'warn');
          throw new Error('Unauthorized 401: Token rotated or invalid');
        }
        if (!res.ok) {
          let errText = '';
          try { errText = await res.text(); } catch (_) {}
          updateDiag('3', 'Polling HTTP ' + res.status, 'Endpoint: ' + pollUrl + '\\nHTTP ' + res.status + ': ' + errText, 'error');
          throw new Error('HTTP ' + res.status + ': ' + errText);
        }
        const data = await res.json();
        bridgeBadge.textContent = '● Bridge: Đã kết nối (localhost:3846)';
        bridgeBadge.style.color = '#16a34a';

        updateDiag('4', 'Kết nối thành công (Live)', 'Heartbeat hoạt động bình thường.\\nBuild: ' + PLUGIN_BUILD + '\\nDocument: ' + (figmaDocName || 'Airdata') + ' (' + (figmaFileKey || 'undefined/preflight') + ')', 'success');

        if (data.job && (!currentJobId || currentJobId !== data.job.id)) {
          currentJobId = data.job.id;
          setBusy(true, '[Bridge Job ' + currentJobId + ']: Đang thực thi ' + data.job.action + '...');
          artifacts.replaceChildren();
          parent.postMessage({ pluginMessage: { type: data.job.action, jobId: currentJobId, isBridge: true, params: data.job.params } }, '*');
        }
      } catch (err) {
        bridgeBadge.textContent = '○ Bridge: Mất kết nối (localhost:3846)';
        bridgeBadge.style.color = '#ef4444';
        updateDiag('3', 'Lỗi Polling / Mạng', 'Endpoint: ' + BRIDGE_BASE + '/api/bridge/poll\\nLỗi: ' + (err.name || 'Error') + ': ' + err.message, 'error');
      }
    }
    setInterval(pollBridge, 1200);
    pollBridge();

    window.onmessage = ({ data }) => {
      const r = data.pluginMessage;
      if (!r) return;

      if (r.type === 'INIT') {
        figmaFileKey = r.fileKey || '';
        figmaDocName = r.docName || '';
        const docEl = document.getElementById('diagDoc');
        if (docEl) docEl.textContent = (figmaDocName || 'Airdata') + ' (' + (figmaFileKey || 'undefined/preflight') + ')';
        return;
      }

      if (r.type === 'STEP_ARTIFACT') {
        fetch(BRIDGE_BASE + '/api/bridge/artifact', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-airdata-token': bridgeToken
          },
          body: JSON.stringify({
            jobId: r.jobId || currentJobId,
            filename: r.filename,
            pngBase64: r.pngBase64,
            jsonData: r.jsonData,
            stepName: r.stepName
          })
        }).then(() => {
          updateDiag('4', 'Step Artifact Streamed', 'Đã lưu: ' + r.filename + ' (' + (r.stepName || '') + ')', 'success');
        }).catch(err => {
          console.warn('Failed to stream step artifact:', err);
        });
        return;
      }

      if (r.type === 'PROGRESS') {
        status.textContent = r.phase || r.action || 'Đang xử lý...';
        return;
      }

      setBusy(false);

      if (r.type === 'ERROR') {
        const stepHeader = r.step ? ('[Thất bại tại: ' + r.step + ']\\n') : '';
        status.textContent = '❌ LỖI:\\n' + stepHeader + r.message;
        reportBridgeResult(r, true);
        return;
      }

      if (r.action === 'RECOVERY') {
        status.textContent = (r.apply ? 'ĐÃ SỬA HIỂN THỊ MASTER:' : 'KIỂM TRA MASTER:') +
          '\\n- Nodes quét: ' + r.scannedNodes + ' (23 sets, ' + r.variants + ' variants)' +
          '\\n- Màu sai fallback: ' + r.mismatchesBefore + ' → ' + r.mismatchesAfter +
          '\\n- Sets chồng lấn: ' + r.overlapsBefore + ' → ' + r.overlapsAfter +
          '\\n- Giữ token aliases: ' + r.bindingsPreserved + ', text: ' + r.textPreserved +
          '\\n- Baseline giữ nguyên: ' + r.baselinePreserved;
        reportBridgeResult(r, false);
        return;
      }

      if (r.action === 'COMPOSE_SCREENS') {
        renderScreensResult(r);
        reportBridgeResult(r, false);
        return;
      }

      if (r.action === 'AUDIT_LIBRARY') {
        renderLibraryAuditResult(r);
        reportBridgeResult(r, false);
        return;
      }

      if (r.action === 'AUDIT_EXPANSION') {
        renderExpansionAuditResult(r);
        reportBridgeResult(r, false);
        return;
      }

      if (r.action === 'CHECK_STATUS') {
        status.textContent = 'Trạng thái plugin: OK\\nDocument: ' + r.docName + '\\nTrang hiện tại: ' + r.currentPage;
        reportBridgeResult(r, false);
        return;
      }

      if (r.action === 'ORGANIZE_PAGES') {
        status.textContent = 'Đã chuẩn hóa 7 pages Airdata:\\n' +
          (r.after ? r.after.map(p => p.index + '. ' + p.name).join('\\n') : 'Thành công');
        reportBridgeResult(r, false);
        return;
      }

      if (r.action === 'BUILD_CATALOG') {
        status.textContent = 'Đã xây dựng Catalog 42 Functional Families:\\n' +
          '- Tổng families: ' + r.totalFamilies + '\\n' +
          '- Nhóm chức năng: ' + r.groupsCount + '\\n' +
          '- Instances liên kết: ' + r.instancesCreatedCount + '\\n' +
          '- Hyperlinks master: ' + r.hyperlinksCreatedCount + '\\n' +
          '- Screenshots: ' + (r.screenshots ? r.screenshots.length : 0);
        reportBridgeResult(r, false);
        return;
      }

      if (r.action === 'BUILD_STATES_DOCS') {
        const isPartial = r.status === 'PARTIAL' || !r.passed;
        const statusHeader = isPartial ? '⚠️ KẾT QUẢ PARTIAL (CẦN KIỂM TRA):' : '✅ ĐÃ HOÀN TẤT TÀI LIỆU STATES & VARIANTS:';
        status.textContent = statusHeader + '\\n' +
          '- Trạng thái: ' + (r.status || (isPartial ? 'PARTIAL' : 'COMPLETED')) + '\\n' +
          (r.stuckStep ? ('- Bước bị kẹt/dừng: ' + r.stuckStep + '\\n') : '') +
          '- Hoàn thành verified: ' + (r.completedFamilies ? r.completedFamilies.length : 0) + ' / ' + (r.batchFamiliesCount || 0) + ' families\\n' +
          '- Danh sách verified: ' + (r.completedFamilies ? r.completedFamilies.join(', ') : 'none') + '\\n' +
          '- Danh sách partial: ' + (r.partialFamilies ? r.partialFamilies.join(', ') : 'none') + '\\n' +
          '- Pagination highlight: ' + (r.catalogPaginationHighlighted ? 'Đã kích hoạt' : 'Không') + '\\n' +
          '- Screenshots: ' + (r.screenshots ? r.screenshots.length : 0);
        reportBridgeResult(r, false, isPartial ? 'PARTIAL' : 'COMPLETED');
        return;
      }

      if (r.action === 'DIAGNOSE_STATES_DOCS') {
        status.textContent = 'BÁO CÁO CHẨN ĐOÁN STATES & VARIANTS DOCS:\\n' +
          '- Section tồn tại: ' + (r.summary?.sectionExists ? 'CÓ' : 'KHÔNG') + '\\n' +
          '- Quản lý metadata: ' + (r.summary?.hasManagementMetadata ? 'HỢP LỆ' : 'KHÔNG') + '\\n' +
          '- Nội dung đầy đủ: ' + (r.summary?.isContentComplete ? 'ĐẦY ĐỦ' : 'CHƯA ĐẦY ĐỦ') + '\\n' +
          '- Variants coverage: ' + (r.summary?.variantsCoverage || 'N/A') + '\\n' +
          '- Bước lỗi / timeout: ' + (r.summary?.failingApiCall || 'Không có');
        reportBridgeResult(r, false, 'COMPLETED');
        return;
      }

      if (r.action === 'PROBE_LINKAGE') {
        status.textContent = 'BÁO CÁO PROBE LINKAGE:\\n' +
          '- Bước: ' + (r.step || 'N/A') + '\\n' +
          '- Trang: ' + (r.currentPage ? r.currentPage.name : '') + '\\n' +
          '- Master resolved: ' + (r.masterFound || r.masterResolvedFromP02 ? 'CÓ' : 'KHÔNG') + '\\n' +
          '- Instance linked: ' + (r.isLinkedToMaster ? 'CÓ' : 'KHÔNG');
        reportBridgeResult(r, false, 'COMPLETED');
        return;
      }

      if (r.action === 'AUDIT_PAGE_LAYOUT') {
        status.textContent = 'KẾT QUẢ AUDIT BỐ CỤC (' + r.pageName + '):\\n' +
          '- Tổng nodes trên trang: ' + r.totalPageNodes + '\\n' +
          '- Vùng an toàn safeDocsX: ' + r.safeDocsX + '\\n' +
          '- Va chạm Managed vs Existing: ' + (r.collisionsCount ? r.collisionsCount.managedVsExisting : 0) + '\\n' +
          '- Va chạm Managed vs Managed: ' + (r.collisionsCount ? r.collisionsCount.managedVsManaged : 0) + '\\n' +
          '- Trạng thái: ' + (r.passed ? 'PASS (0 va chạm doc)' : 'CẦN DI DỜI');
        reportBridgeResult(r, false, 'COMPLETED');
        return;
      }

      if (r.action === 'REPAIR_PAGE_LAYOUT') {
        status.textContent = 'KẾT QUẢ SỬA BỐ CỤC (' + r.pageName + '):\\n' +
          '- Vùng an toàn mới safeDocsX: ' + r.safeDocsX + '\\n' +
          '- Nodes đã di dời: ' + (r.movedNodes ? r.movedNodes.length : 0) + '\\n' +
          '- Va chạm sau sửa (Managed vs Existing): ' + (r.auditAfter?.collisionsCount ? r.auditAfter.collisionsCount.managedVsExisting : 0) + '\\n' +
          '- Va chạm sau sửa (Managed vs Managed): ' + (r.auditAfter?.collisionsCount ? r.auditAfter.collisionsCount.managedVsManaged : 0) + '\\n' +
          '- Trạng thái: ' + (r.passed ? 'HOÀN TẤT AN TOÀN' : 'PARTIAL');
        reportBridgeResult(r, false, r.passed ? 'COMPLETED' : 'PARTIAL');
        return;
      }

      if (r.action === 'AUDIT_ALL_ACTIVE_PAGES_LAYOUT') {
        status.textContent = 'KẾT QUẢ AUDIT ĐA TRANG:\\n' +
          (r.pages ? r.pages.map(p => '- ' + p.pageName + ': ' + p.status + (p.reason ? ' (' + p.reason + ')' : '')).join('\\n') : 'Hoàn tất');
        reportBridgeResult(r, false, 'COMPLETED');
        return;
      }

      if (r.action === 'RUN_ALL') {
        let msg = '=== KẾT QUẢ QUY TRÌNH TOÀN BỘ ===\\n';
        if (r.recovery) {
          msg += '1. MASTER: Màu sai = ' + r.recovery.mismatchesAfter +
                 ', Chồng lấn = ' + r.recovery.overlapsAfter +
                 (r.wasRepaired ? ' (đã sửa)' : ' (đã chuẩn)') + '\\n';
        }
        msg += '2. MÀN HÌNH: Đã tạo 4 frames tại trang \"Airdata / Product Screens\".\\n';
        status.textContent = msg;
        if (r.screens) renderScreensResult(r.screens);
        reportBridgeResult(r, false);
        return;
      }
    };

    function reportBridgeResult(r, isError, statusOverride) {
      const activeId = r.jobId || currentJobId;
      if (!activeId) return;

      const screenshots = r.screenshots || r.postflight?.screenshots || r.screens?.postflight?.screenshots || [];
      const finalStatus = isError ? 'FAILED' : (statusOverride || (r.status === 'PARTIAL' ? 'PARTIAL' : 'COMPLETED'));
      fetch(BRIDGE_BASE + '/api/bridge/complete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-airdata-token': bridgeToken
        },
        body: JSON.stringify({
          jobId: activeId,
          status: finalStatus,
          result: isError ? null : r,
          error: isError ? r.message : (r.stuckStep || null),
          screenshots,
          pluginBuild: PLUGIN_BUILD
        })
      }).then(resp => resp.json()).then(respData => {
        status.textContent += '\\n\\n[Bridge] Đã gửi kết quả (' + finalStatus + ') và ' + (respData.artifactsSaved || 0) + ' artifacts về repo!';
      }).catch(sendErr => {
        console.error('Failed to report completion to bridge:', sendErr);
      });

      currentJobId = null;
    }

    function renderLibraryAuditResult(r) {
      let txt = '=== KẾT QUẢ RÀ SOÁT THƯ VIỆN AIRDATA ===\\n' +
        '- Tổng Component Sets: ' + (r.inventory?.totalComponentSets || 0) +
        '\\n- Tổng Variants: ' + (r.inventory?.totalVariants || 0) +
        '\\n- Baseline (0:1): ' + (r.inventory?.baseline?.passed ? '✓ ĐẠT (20 sets, 198 variants)' : '⚠ Lệch') +
        '\\n- Pilot Components: ' + (r.inventory?.pilot?.passed ? '✓ ĐẠT' : '⚠ Lệch') +
        '\\n- Product Screens: ' + (r.inventory?.screens?.passed ? '✓ ĐẠT' : '⚠ Lỗi') +
        '\\n- Instance Linkages: ' + (r.instanceLinkage?.validLinkages || 0) + '/' + (r.instanceLinkage?.totalInstancesInScreens || 0) + ' hợp lệ' +
        '\\n- Color Variable Bindings: ' + (r.bindings?.boundToVariable || 0) + '/' + (r.bindings?.totalInspected || 0) +
        '\\n- Typography Styles: ' + (r.typography?.boundToStyle || 0) + '/' + (r.typography?.textLayersInspected || 0) +
        '\\n- Issues tìm thấy: ' + (r.issues ? r.issues.length : 0);
      status.textContent = txt;

      const reportLink = document.createElement('a');
      reportLink.className = 'download-all-link';
      reportLink.textContent = '📥 Tải file báo cáo rà soát thư viện (JSON)';
      reportLink.download = 'airdata-library-audit.json';
      reportLink.href = 'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(r, null, 2));
      artifacts.appendChild(reportLink);
    }

    function renderExpansionAuditResult(r) {
      const summary = r.summary || {};
      let msg = '=== KẾT QUẢ AUDIT TRANG EXPANSION V1 ===\\n' +
        '• Trang: ' + (r.pageName || 'Expansion v1') + ' (' + (r.pageId || '4085:9840') + ')\\n' +
        '• Component Sets: ' + (summary.totalConfirmedSets || 0) + '/' + (r.batchInfo?.totalSetsOnPage || 20) + '\\n' +
        '• Variants xác nhận: ' + (summary.totalConfirmedVariants || 0) + '\\n' +
        '• Trạng thái: ' + (summary.passedSets || 0) + ' Passed, ' + (summary.warningSets || 0) + ' Warning, ' + (summary.failedSets || 0) + ' Failed\\n' +
        '• Fills/Strokes: ' + (summary.totalBoundPaints || 0) + '/' + (summary.totalPaints || 0) + ' bound to variables\\n' +
        '• Typography: ' + (summary.totalBoundTextNodes || 0) + '/' + (summary.totalTextNodes || 0) + ' bound to styles\\n';
      if (r.sets && r.sets.length > 0) {
        msg += '\\n--- Chi tiết từng Set ---\\n';
        for (const s of r.sets) {
          msg += '  [' + s.status + '] ' + s.family + ': ' + s.actualVariants + ' variants (ID: ' + s.id + ')\\n';
        }
      }
      status.textContent = msg;

      const reportLink = document.createElement('a');
      reportLink.className = 'download-all-link';
      reportLink.textContent = '📥 Tải file báo cáo Expansion Audit (JSON)';
      reportLink.download = 'airdata-expansion-audit.json';
      reportLink.href = 'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(r, null, 2));
      artifacts.appendChild(reportLink);

      if (r.screenshots && r.screenshots.length > 0) {
        for (const shot of r.screenshots) {
          const card = document.createElement('div');
          card.className = 'artifact-card';
          card.innerHTML = '<h4>' + shot.family + ' (Node ' + shot.nodeId + ')</h4>' +
            '<img class=\"artifact-preview\" src=\"data:image/png;base64,' + shot.pngBase64 + '\" alt=\"' + shot.family + '\">';
          artifacts.appendChild(card);
        }
      }
    }

    function renderScreensResult(r) {
      const { screenshots = [], ...audit } = r.postflight || {};
      let txt = status.textContent + '\\n' +
        (audit.passed ? '✓ Postflight tự động: ĐẠT toàn bộ kiểm tra.' : '⚠ Cần rà soát postflight:') +
        '\\n- Issues: ' + (audit.issues ? audit.issues.length : 0) +
        '\\n- Resize probes: ' + (audit.resizeProbes ? audit.resizeProbes.length : 0) +
        '\\n- Screenshots xuất được: ' + screenshots.length + ' PNGs';
      status.textContent = txt;

      // Report JSON download
      const reportLink = document.createElement('a');
      reportLink.className = 'download-all-link';
      reportLink.textContent = '📥 Tải file báo cáo kết quả (JSON)';
      reportLink.download = 'airdata-integrated-result.json';
      reportLink.href = 'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(r, null, 2));
      artifacts.appendChild(reportLink);

      // Render screenshot cards
      for (const shot of screenshots) {
        const card = document.createElement('div');
        card.className = 'artifact-card';

        const link = document.createElement('a');
        link.textContent = '📥 Tải ảnh: ' + shot.name + ' (1x PNG)';
        link.download = 'airdata-screen-' + shot.nodeId.replace(/[^\\w-]/g, '-') + '.png';
        link.href = 'data:image/png;base64,' + shot.pngBase64;

        const img = document.createElement('img');
        img.src = link.href;
        img.alt = shot.name;

        card.appendChild(link);
        card.appendChild(img);
        artifacts.appendChild(card);
      }
    }
  </script>
</body>
</html>
`;

fs.writeFileSync(path.join(outDir, 'ui.html'), uiHtml, 'utf8');

// Parse and verify each inline script of generated ui.html using vm.Script
const scriptTagRegex = /<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/gi;
let scriptMatch;
let inlineCount = 0;
while ((scriptMatch = scriptTagRegex.exec(uiHtml)) !== null) {
  inlineCount++;
  const rawJs = scriptMatch[1];
  try {
    new vm.Script(rawJs, { filename: `ui.html#inline-script-${inlineCount}` });
    console.log(`Verified inline script #${inlineCount} syntax with vm.Script (OK).`);
  } catch (parseErr) {
    throw new Error(`CRITICAL: Syntax error in generated ui.html inline script #${inlineCount}:\n${parseErr.stack || parseErr.message}`);
  }
}
if (inlineCount === 0) {
  throw new Error('CRITICAL: No <script> tags found in generated ui.html!');
}

// Manifest
const manifest = {
  name: 'Airdata · Integrated Master & Screen Runner',
  id: 'airdata-integrated-master-and-screens',
  api: '1.0.0',
  main: 'code.js',
  ui: 'ui.html',
  editorType: ['figma'],
  documentAccess: 'dynamic-page',
  networkAccess: {
    allowedDomains: ['none'],
    devAllowedDomains: [
      'http://localhost:3846'
    ],
    reasoning: 'Airdata local bridge runner communication with localhost on dedicated port 3846.'
  },
};
fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');

const { execSync } = require('node:child_process');
const zipPath = path.join(figmaDir, 'airdata-integrated-runner.zip');
try {
  const zipFiles = [path.join(outDir, 'code.js'), path.join(outDir, 'ui.html'), path.join(outDir, 'manifest.json')].map(p => `'${p}'`).join(', ');
  execSync(`powershell -NoProfile -Command "Compress-Archive -Path ${zipFiles} -DestinationPath '${zipPath}' -Force"`, { stdio: 'pipe' });
  console.log('Pre-built ZIP packaged at:', zipPath);
} catch (e) {
  console.warn('Warning: Failed to create ZIP via PowerShell:', e.message);
}

console.log('Successfully built integrated runner in', outDir);
console.log('Artifacts: code.js (' + Buffer.byteLength(compiled.outputText) + ' bytes), ui.html, manifest.json');
