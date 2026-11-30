'use strict';

(() => {
  const $ = (id) => document.getElementById(id);
  const state = {
    suggestions: [],
    confirmedTerms: [],
    project: null,
    questions: [],
    index: 0,
    completed: new Set(),
    attempts: {},
    activeRecognition: null
  };

  const termCatalog = [
    { name: 'React', patterns: ['\\breact(?:\\.js)?\\b', 'రియాక్ట్'], role: 'Frontend user-interface library', question: 'What role does React play in your project?', checks: [{ label: 'Frontend or user interface', pattern: 'frontend|front.end|user interface|ui|interface|వెబ్ పేజీ|స్క్రీన్' }, { label: 'Components or reusable UI', pattern: 'components?|reusable|కాంపోనెంట్' }] },
    { name: 'Node.js', patterns: ['\\bnode(?:\\.js)?\\b', 'నోడ్'], role: 'JavaScript runtime often used for server-side code', question: 'What does Node.js handle in your project?', checks: [{ label: 'Backend or server-side work', pattern: 'backend|back.end|server|సర్వర్|బ్యాక్.?ఎండ్' }, { label: 'Request handling or application logic', pattern: 'request|api|logic|handle|రెక్వెస్ట్|లాజిక్' }] },
    { name: 'Express.js', patterns: ['\\bexpress(?:\\.js)?\\b'], role: 'Node.js web framework', question: 'How does Express.js support your backend?', checks: [{ label: 'Backend or server', pattern: 'backend|server|బ్యాక్.?ఎండ్|సర్వర్' }, { label: 'Routes or API endpoints', pattern: 'route|endpoint|api|రూట్' }] },
    { name: 'MongoDB', patterns: ['\\bmongodb\\b', '\\bmongo\\b', 'మాంగోడిబి'], role: 'Document-oriented database', question: 'What information does MongoDB store in your project?', checks: [{ label: 'Database or data storage', pattern: 'database|store|storage|డేటాబేస్|స్టోర్|నిల్వ' }, { label: 'Documents, records or specific data', pattern: 'document|record|student|user|project|డాక్యుమెంట్|విద్యార్థి|వివరాలు|డేటా' }] },
    { name: 'JavaScript', patterns: ['\\bjavascript\\b', '\\bjs\\b', 'జావాస్క్రిప్ట్'], role: 'Programming language for web behaviour', question: 'How is JavaScript used in your project?', checks: [{ label: 'Application logic or interactivity', pattern: 'logic|interactive|event|function|ఇంటరాక్టివ్|లాజిక్' }, { label: 'Browser or server usage', pattern: 'browser|frontend|backend|server|బ్రౌజర్|సర్వర్' }] },
    { name: 'TypeScript', patterns: ['\\btypescript\\b'], role: 'Typed superset of JavaScript', question: 'Why did you use TypeScript in your project?', checks: [{ label: 'Types or type safety', pattern: 'type|type safety|typed|టైప్' }, { label: 'JavaScript or maintainability', pattern: 'javascript|maintain|error|జావాస్క్రిప్ట్' }] },
    { name: 'Python', patterns: ['\\bpython\\b', 'పైథాన్'], role: 'General-purpose programming language', question: 'What task does Python perform in your project?', checks: [{ label: 'Specific task or logic', pattern: 'script|logic|process|automation|processing|ప్రాసెస్|ఆటోమేషన్' }, { label: 'Data, backend or automation context', pattern: 'data|backend|automation|analysis|డేటా|బ్యాక్.?ఎండ్' }] },
    { name: 'Java', patterns: ['\\bjava\\b', 'జావా'], role: 'General-purpose programming language', question: 'What part of your project is implemented in Java?', checks: [{ label: 'Application or backend logic', pattern: 'logic|backend|application|android|లాజిక్|అప్లికేషన్' }, { label: 'Object-oriented or class structure', pattern: 'class|object|oop|object.oriented|క్లాస్|ఆబ్జెక్ట్' }] },
    { name: 'HTML', patterns: ['\\bhtml\\b'], role: 'Markup for webpage structure', question: 'How does HTML contribute to your application?', checks: [{ label: 'Page structure or markup', pattern: 'structure|markup|page|వెబ్ పేజీ|స్ట్రక్చర్' }, { label: 'Elements or forms', pattern: 'element|form|input|ఎలిమెంట్|ఫారం' }] },
    { name: 'CSS', patterns: ['\\bcss\\b'], role: 'Styles and layouts web content', question: 'How did you use CSS in your project?', checks: [{ label: 'Styling or layout', pattern: 'style|layout|design|రూపం|లేఅవుట్' }, { label: 'Responsive design or visual presentation', pattern: 'responsive|mobile|screen|visual|మొబైల్|స్క్రీన్' }] },
    { name: 'Firebase', patterns: ['\\bfirebase\\b'], role: 'Backend platform with hosted app services', question: 'Which Firebase service or feature does your project use?', checks: [{ label: 'Authentication, database or hosting', pattern: 'auth|login|database|firestore|realtime|hosting|లాగిన్|డేటాబేస్' }, { label: 'Specific stored data or user flow', pattern: 'user|data|document|request|యూజర్|డేటా' }] },
    { name: 'MySQL', patterns: ['\\bmysql\\b'], role: 'Relational SQL database', question: 'How is MySQL used to organise your project data?', checks: [{ label: 'Relational database or SQL', pattern: 'database|sql|relational|డేటాబేస్' }, { label: 'Tables, rows or relationships', pattern: 'table|row|column|relationship|టేబుల్|కాలమ్' }] },
    { name: 'PostgreSQL', patterns: ['\\bpostgres(?:ql)?\\b'], role: 'Relational SQL database', question: 'What data does PostgreSQL manage in your project?', checks: [{ label: 'Database or SQL', pattern: 'database|sql|డేటాబేస్' }, { label: 'Tables, records or relationships', pattern: 'table|record|relationship|టేబుల్|రికార్డ్' }] },
    { name: 'SQLite', patterns: ['\\bsqlite\\b'], role: 'Lightweight relational database', question: 'Why is SQLite suitable for this part of your project?', checks: [{ label: 'Local or embedded database', pattern: 'local|embedded|database|డేటాబేస్' }, { label: 'Tables or SQL data', pattern: 'table|sql|data|టేబుల్|డేటా' }] },
    { name: 'REST API', patterns: ['\\brest\\s*api\\b', '\\brestful\\b'], role: 'HTTP interface for exchanging data', question: 'How does your project use its REST API?', checks: [{ label: 'HTTP requests or endpoints', pattern: 'http|request|endpoint|api|రెక్వెస్ట్|ఎండ్.?పాయింట్' }, { label: 'Data exchange or response', pattern: 'json|response|exchange|data|రిస్పాన్స్|డేటా' }] },
    { name: 'Git', patterns: ['\\bgit\\b'], role: 'Version-control system', question: 'How did Git help you manage project changes?', checks: [{ label: 'Version control or history', pattern: 'version|history|change|commit|వెర్షన్|కమిట్' }, { label: 'Branching or collaboration', pattern: 'branch|merge|collaborat|team|బ్రాంచ్|టీమ్' }] },
    { name: 'GitHub', patterns: ['\\bgithub\\b'], role: 'Repository hosting and collaboration platform', question: 'How did you use GitHub during development?', checks: [{ label: 'Repository or code hosting', pattern: 'repo|repository|host|code|కోడ్|రిపాజిటరీ' }, { label: 'Collaboration or version history', pattern: 'collaborat|pull request|commit|history|టీమ్|కమిట్' }] },
    { name: 'Docker', patterns: ['\\bdocker\\b'], role: 'Container packaging and runtime platform', question: 'What does Docker package or run for your project?', checks: [{ label: 'Container or image', pattern: 'container|image|కంటైనర్|ఇమేజ్' }, { label: 'Environment or deployment consistency', pattern: 'environment|deploy|consistent|run|ఎన్విరాన్మెంట్|డిప్లాయ్' }] },
    { name: 'nginx', patterns: ['\\bnginx\\b'], role: 'Web server that serves the static application', question: 'How does nginx serve your application?', checks: [{ label: 'Web server or static files', pattern: 'web server|static|serve|hosting|వెబ్ సర్వర్|ఫైల్స్' }, { label: 'HTTP or port', pattern: 'http|port|request|రిస్పాన్స్|పోర్ట్' }] },
    { name: 'Vite', patterns: ['\\bvite\\b'], role: 'Frontend development server and build tool', question: 'What role does Vite play during development or build?', checks: [{ label: 'Development server', pattern: 'dev|development|server|సర్వర్' }, { label: 'Build or bundling', pattern: 'build|bundle|assets|బిల్డ్' }] },
    { name: 'Angular', patterns: ['\\bangular\\b'], role: 'Frontend application framework', question: 'How is Angular used in your frontend?', checks: [{ label: 'Frontend or user interface', pattern: 'frontend|interface|ui|ఫ్రంట్.?ఎండ్' }, { label: 'Components or services', pattern: 'component|service|module|కాంపోనెంట్' }] },
    { name: 'Vue', patterns: ['\\bvue(?:\.js)?\\b'], role: 'Frontend framework', question: 'What interface or feature did you build using Vue?', checks: [{ label: 'Frontend or interface', pattern: 'frontend|interface|ui|ఫ్రంట్.?ఎండ్' }, { label: 'Components or reactive data', pattern: 'component|reactive|state|కాంపోనెంట్' }] },
    { name: 'Kotlin', patterns: ['\\bkotlin\\b'], role: 'Programming language often used for Android', question: 'What part of your application uses Kotlin?', checks: [{ label: 'Android or application code', pattern: 'android|app|application|ఆండ్రాయిడ్|అప్లికేషన్' }, { label: 'Classes, functions or data', pattern: 'class|function|data|క్లాస్|ఫంక్షన్' }] },
    { name: 'Android', patterns: ['\\bandroid\\b'], role: 'Mobile operating system and application platform', question: 'Which Android feature or screen is important in your project?', checks: [{ label: 'Mobile application or screen', pattern: 'mobile|screen|activity|ఆండ్రాయిడ్|మొబైల్|స్క్రీన్' }, { label: 'User interaction or device feature', pattern: 'user|permission|device|interaction|యూజర్|పర్మిషన్' }] },
    { name: 'Next.js', patterns: ['\\bnext\\.js\\b', '\\bnextjs\\b'], role: 'React framework for web applications', question: 'Why did you use Next.js for this application?', checks: [{ label: 'React or frontend framework', pattern: 'react|frontend|framework|ఫ్రంట్.?ఎండ్' }, { label: 'Routing, rendering or pages', pattern: 'route|render|page|రూట్|పేజీ' }] },
    { name: 'Tailwind CSS', patterns: ['\\btailwind(?:\\s*css)?\\b'], role: 'Utility-first CSS framework', question: 'How did Tailwind CSS help style your interface?', checks: [{ label: 'CSS utilities or styling', pattern: 'css|class|utility|style|స్టైల్' }, { label: 'Layout or responsive design', pattern: 'layout|responsive|mobile|లేఅవుట్|మొబైల్' }] }
  ];

  const structureChecks = [
    { label: 'Purpose or reason', pattern: 'because|purpose|reason|problem|solve|need|why|ఎందుక|సమస్య|కోసం|ఉద్దేశం' },
    { label: 'Example or specific detail', pattern: 'for example|such as|example|like|ఉదాహరణ|వంటి' },
    { label: 'Personal contribution', pattern: 'i built|i developed|i designed|i implemented|my role|i worked|నేను|నా పాత్ర|తయారు చేశా|అభివృద్ధి చేశా' },
    { label: 'Result or outcome', pattern: 'result|output|helps|improves|reduc|allows|సహాయ|ఫలితం|తగ్గ|పొంద' }
  ];

  const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const hasPattern = (text, pattern) => {
    try { return new RegExp(pattern, 'i').test(text); } catch { return false; }
  };
  const normalize = (value) => value.trim().replace(/\s+/g, ' ');
  const appendText = (base, addition) => {
    const left = normalize(base);
    const right = normalize(addition);
    if (!right) return left;
    return left ? `${left} ${right}` : right;
  };

  const PROFILE_FIELDS = ['problem', 'users', 'technologies', 'workflow', 'contribution'];

  function readProfileFields() {
    return Object.fromEntries(PROFILE_FIELDS.map((key) => [key, normalize($(`project-${key}`).value)]));
  }

  function syncProjectDescription() {
    const fields = readProfileFields();
    const labels = { problem: 'Problem', users: 'Target users', technologies: 'Technologies', workflow: 'Workflow', contribution: 'Personal contribution' };
    $('project-description').value = PROFILE_FIELDS
      .filter((key) => fields[key])
      .map((key) => `${labels[key]}: ${fields[key]}`)
      .join('\n');
    return fields;
  }

  function renderTerms() {
    const host = $('term-list');
    host.replaceChildren();
    if (!state.suggestions.length) {
      const p = document.createElement('p');
      p.className = 'empty-hint';
      p.textContent = 'Answer the technology prompt, then select “Find technology terms”. You can also add a missing term manually.';
      host.append(p);
      return;
    }
    state.suggestions.forEach((term) => {
      const card = document.createElement('div');
      card.className = `term-chip${term.confirmed ? ' confirmed' : ''}`;
      const main = document.createElement('div');
      main.className = 'term-chip-main';
      const title = document.createElement('strong');
      title.textContent = term.name;
      const description = document.createElement('span');
      description.textContent = term.role;
      main.append(title, description);
      const actions = document.createElement('div');
      actions.style.display = 'flex';
      actions.style.alignItems = 'center';
      actions.style.gap = '3px';
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'term-state';
      toggle.textContent = term.confirmed ? 'Confirmed ✓' : 'Confirm';
      toggle.setAttribute('aria-pressed', String(term.confirmed));
      toggle.addEventListener('click', () => {
        term.confirmed = !term.confirmed;
        renderTerms();
      });
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'term-remove';
      remove.textContent = '×';
      remove.setAttribute('aria-label', `Remove ${term.name}`);
      remove.addEventListener('click', () => {
        state.suggestions = state.suggestions.filter((item) => item.id !== term.id);
        renderTerms();
      });
      actions.append(toggle, remove);
      card.append(main, actions);
      host.append(card);
    });
  }

  function detectTerms() {
    syncProjectDescription();
    const text = `${$('project-name').value} ${$('project-description').value}`;
    let added = 0;
    termCatalog.forEach((definition) => {
      const found = definition.patterns.some((pattern) => hasPattern(text, pattern));
      const already = state.suggestions.some((item) => item.name.toLowerCase() === definition.name.toLowerCase());
      if (found && !already) {
        state.suggestions.push({ id: `catalog-${definition.name}`, name: definition.name, role: definition.role, checks: definition.checks, question: definition.question, confirmed: false, custom: false });
        added += 1;
      }
    });
    renderTerms();
    $('project-validation').textContent = added ? `Found ${added} new suggestion${added === 1 ? '' : 's'}. Confirm only the terms you used.` : 'No new known terms found. You can add a missing term manually.';
  }

  function addCustomTerm() {
    const value = normalize($('custom-term').value);
    if (!value) return;
    if (state.suggestions.some((item) => item.name.toLowerCase() === value.toLowerCase())) {
      $('project-validation').textContent = 'That term is already in the list.';
      return;
    }
    const known = termCatalog.find((item) => item.name.toLowerCase() === value.toLowerCase());
    state.suggestions.push({
      id: `custom-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      name: known ? known.name : value,
      role: known ? known.role : 'Student-provided technology or tool',
      checks: known ? known.checks : [],
      question: known ? known.question : `What role does ${value} play in your project?`,
      confirmed: false,
      custom: !known
    });
    $('custom-term').value = '';
    renderTerms();
    $('project-validation').textContent = 'Term added as an unconfirmed suggestion. Confirm it if you used it.';
  }

  function buildQuestions(project) {
    const profile = project.fields || {};
    const questionSnippet = (value, max = 110) => {
      const text = normalize(value || '');
      return text.length > max ? `${text.slice(0, max - 1)}…` : text;
    };
    const questions = [
      {
        id: 'problem', type: 'general',
        text: profile.problem
          ? `You described this problem: “${questionSnippet(profile.problem)}”. Why is it important to solve?`
          : `What problem does ${project.name} solve, and why does it matter?`,
        checks: [
          { label: 'Problem or need', pattern: 'problem|need|challenge|issue|సమస్య|అవసరం|ఇబ్బంది' },
          { label: 'Target user', pattern: 'student|user|customer|people|విద్యార్థి|యూజర్|ప్రజలు' },
          { label: 'Purpose or benefit', pattern: 'help|purpose|benefit|solve|సహాయ|ఉపయోగం|పరిష్కారం' }
        ],
        coach: 'Explain the problem in your own words, who experiences it, and why solving it matters. These checks are prompts, not a correctness score.'
      },
      ...(project.fields && project.fields.users ? [{
        id: 'users', type: 'general',
        text: `You identified these target users: ${project.fields.users.slice(0, 120)}. How does your project help them?`,
        checks: [
          { label: 'User need or context', pattern: 'student|user|customer|people|విద్యార్థి|యూజర్|ప్రజలు|need|problem|అవసరం|సమస్య' },
          { label: 'Specific benefit or use', pattern: 'help|allow|support|benefit|use|సహాయ|ఉపయోగ|మద్దతు' }
        ],
        coach: 'Connect the stated target users to a real need and explain the practical benefit your project offers.'
      }] : []),
      {
        id: 'workflow', type: 'general',
        text: profile.workflow
          ? `You described this workflow: “${questionSnippet(profile.workflow)}”. Walk through what goes in, what happens, and what comes out.`
          : 'Walk through the main workflow. What goes in, what happens, and what comes out?',
        checks: [
          { label: 'Input', pattern: 'input|enter|receive|upload|speak|voice|ఇన్.?పుట్|ఇస్తారు|పంపుతారు' },
          { label: 'Processing or main steps', pattern: 'process|step|check|store|convert|అమలు|ప్రాసెస్|చేస్తుంది|నిల్వ' },
          { label: 'Output or result', pattern: 'output|result|display|show|response|ఫలితం|చూపిస్తుంది|అవుట్.?పుట్' }
        ],
        coach: 'Describe the workflow in order: input, the important processing steps, and the result the user sees.'
      },
      {
        id: 'contribution', type: 'general',
        text: profile.contribution
          ? `You said your contribution was: “${questionSnippet(profile.contribution)}”. Which part did you personally design or implement, and how?`
          : 'What did you personally design, develop or implement in this project?',
        checks: [
          { label: 'Personal responsibility', pattern: 'i built|i developed|i designed|i implemented|my role|నేను|నా పాత్ర|నేనే' },
          { label: 'Specific task or feature', pattern: 'feature|screen|module|database|interface|api|పని|ఫీచర్|మాడ్యూల్|స్క్రీన్' },
          { label: 'Tool or implementation detail', pattern: 'using|with|created|code|tool|ఉపయోగించి|తయారు|కోడ్' }
        ],
        coach: 'Be specific about your own work. Separate what you personally built from what the team or other contributors did.'
      }
    ];

    project.terms.slice(0, 3).forEach((term, index) => {
      questions.push({
        id: `technology-${index}-${term.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        type: 'technology',
        text: term.question,
        checks: term.checks.length ? term.checks : [
          { label: `Name ${term.name} and describe its role`, pattern: escapeRegExp(term.name) },
          { label: 'Explain where or why it is used', pattern: 'use|role|purpose|because|part|ఇందులో|పాత్ర|ఎందుక|ఉపయోగ' }
        ],
        coach: `Explain what ${term.name} does in this specific project, where it is used, and why you chose it. These checks look for discussion signals, not technical correctness.`
      });
    });

    questions.push({
      id: 'limitation', type: 'general',
      text: 'What is one limitation of your project, and what would you improve next?',
      checks: [
        { label: 'A limitation or challenge', pattern: 'limit|challenge|difficult|issue|problem|ప్రతికూల|పరిమితి|సవాలు|ఇబ్బంది' },
        { label: 'A specific improvement', pattern: 'improve|next|future|add|change|మెరుగ|తర్వాత|భవిష్యత్|చేర్చ' }
      ],
      coach: 'Choose one real limitation and explain a practical next step. An honest limitation is stronger than claiming the project is perfect.'
    });
    return questions;
  }

  function setStep(step) {
    document.querySelectorAll('[data-step-indicator]').forEach((element) => {
      const value = Number(element.dataset.stepIndicator);
      element.classList.toggle('active', value === step);
      element.classList.toggle('done', value < step);
    });
  }

  const MAX_SPEECH_CAPTURE_MS = 60000;

  function finalizeRecognition(record, reason = 'ended') {
    if (!record || record.finished) return;
    record.finished = true;
    if (record.limitTimer) window.clearTimeout(record.limitTimer);
    if (record.finalizeFallbackTimer) window.clearTimeout(record.finalizeFallbackTimer);
    record.limitTimer = null;
    record.finalizeFallbackTimer = null;
    record.target.value = appendText(record.baseText, record.finalText);
    if (record.phase === 'project') syncProjectDescription();
    record.interimElement.textContent = '';
    record.startButton.disabled = false;
    record.stopButton.disabled = true;
    if (state.activeRecognition === record) state.activeRecognition = null;

    if (record.errorMessage) {
      record.statusElement.textContent = `${record.errorMessage} Any final words received were kept. You can edit or type the rest.`;
    } else if (reason === 'time-limit') {
      record.statusElement.textContent = 'The 60-second limit was reached. Your final transcript was kept; review and continue with another short recording if needed.';
    } else if (record.userStopped) {
      record.statusElement.textContent = 'Capture stopped. Final results received before the browser ended are preserved. Review and edit the transcript.';
    } else {
      record.statusElement.textContent = 'The browser ended this recording before you pressed Stop. Final results received were preserved. Press Start to continue in another short segment.';
    }
  }

  function requestRecognitionStop(record, reason = 'manual') {
    if (!record || record.finished || record.finishing) return;
    record.userStopped = reason === 'manual';
    record.stopReason = reason;
    record.finishing = true;
    if (record.limitTimer) window.clearTimeout(record.limitTimer);
    record.limitTimer = null;
    record.stopButton.disabled = true;
    record.statusElement.textContent = reason === 'time-limit'
      ? 'The 60-second limit was reached. Waiting for the browser to return final words…'
      : 'Finishing capture. Waiting for the browser final result…';
    try {
      // stop() asks the browser to finish and return a final result; abort() would discard pending speech.
      record.recognition.stop();
    } catch (error) {
      // Usually onend has already fired if stop() throws. Give any queued browser event a brief chance to arrive.
      record.finalizeFallbackTimer = window.setTimeout(() => finalizeRecognition(record, reason), 500);
    }
  }

  function stopActiveRecognition() {
    if (!state.activeRecognition) return;
    requestRecognitionStop(state.activeRecognition, 'replaced');
  }

  function startRecognition(target, statusElement, interimElement, startButton, stopButton) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      statusElement.textContent = 'Speech recognition is not available in this browser. Type your response instead.';
      return;
    }
    if (state.activeRecognition) {
      statusElement.textContent = 'Finish the current recording before starting another. Press its Stop button first.';
      return;
    }

    const language = $('recognition-language').value;
    let recognition;
    try {
      recognition = new SpeechRecognition();
    } catch (error) {
      statusElement.textContent = `Could not create speech recognition (${error.name || 'error'}). Type your response instead.`;
      return;
    }

    const record = {
      recognition,
      target,
      statusElement,
      interimElement,
      startButton,
      stopButton,
      userStopped: false,
      stopReason: '',
      finishing: false,
      finished: false,
      errorMessage: '',
      finalText: '',
      baseText: target.value,
      phase: target.classList.contains('guided-answer') ? 'project' : (target.id === 'answer-text' ? 'answer' : 'other'),
      limitTimer: null,
      finalizeFallbackTimer: null
    };
    state.activeRecognition = record;
    recognition.lang = language;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    startButton.disabled = true;
    stopButton.disabled = false;
    statusElement.textContent = `Listening in ${language}. Speak for up to 60 seconds, then press Stop. No automatic reconnection.`;
    interimElement.textContent = '';

    recognition.onstart = () => {
      if (!record.finished) statusElement.textContent = `Listening in ${language}. Press Stop when you finish speaking.`;
    };

    recognition.onresult = (event) => {
      if (record.finished) return;
      let interim = '';
      const firstChanged = Number.isInteger(event.resultIndex) ? event.resultIndex : 0;
      for (let index = firstChanged; index < event.results.length; index += 1) {
        const result = event.results[index];
        const text = normalize(result[0] && result[0].transcript ? result[0].transcript : '');
        if (result.isFinal && text) record.finalText = appendText(record.finalText, text);
        else if (text) interim = appendText(interim, text);
      }
      target.value = appendText(record.baseText, record.finalText);
      if (record.phase === 'project') syncProjectDescription();
      interimElement.textContent = interim ? `Live preview (not final): ${interim}` : '';
    };

    recognition.onerror = (event) => {
      const messages = {
        'not-allowed': 'Microphone permission was denied. Allow microphone access in the browser and try again.',
        'service-not-allowed': 'The browser speech service is not allowed. Type your response instead.',
        'network': 'The browser speech service reported a network error. Check the connection and start a new recording.',
        'no-speech': 'No speech was detected in this recording.',
        'audio-capture': 'No usable microphone was found. Check the selected input device.',
        'language-not-supported': `The selected language (${language}) is not supported by this recognition service.`,
        'aborted': record.userStopped ? '' : 'The browser interrupted speech recognition.'
      };
      const message = messages[event.error] || `Speech recognition failed (${event.error || 'unknown error'}).`;
      if (message) record.errorMessage = message;
      interimElement.textContent = '';
    };

    recognition.onend = () => {
      // The browser emits any final result events before onend. Only now expose the completed transcript.
      finalizeRecognition(record, record.stopReason || (record.userStopped ? 'manual' : 'ended'));
    };

    record.limitTimer = window.setTimeout(() => requestRecognitionStop(record, 'time-limit'), MAX_SPEECH_CAPTURE_MS);
    try {
      recognition.start();
    } catch (error) {
      if (record.limitTimer) window.clearTimeout(record.limitTimer);
      record.limitTimer = null;
      record.errorMessage = `Could not start recognition (${error.name || 'error'}). Check microphone permission or type instead.`;
      finalizeRecognition(record, 'start-error');
    }
  }

  function wireSpeech(targetId, startId, stopId, statusId, interimId) {
    const target = $(targetId);
    const start = $(startId);
    const stop = $(stopId);
    const status = $(statusId);
    const interim = $(interimId);
    start.addEventListener('click', () => startRecognition(target, status, interim, start, stop));
    stop.addEventListener('click', () => {
      const active = state.activeRecognition;
      if (active && active.target === target) requestRecognitionStop(active, 'manual');
    });
  }

  function confirmProject() {
    if (state.activeRecognition && state.activeRecognition.phase === 'project') {
      requestRecognitionStop(state.activeRecognition, 'manual');
      $('project-validation').textContent = 'Finishing the current prompt. Wait for its capture-stopped message, then confirm project details again.';
      return;
    }
    const fields = syncProjectDescription();
    const name = normalize($('project-name').value);
    const description = normalize($('project-description').value);
    if (!name || !fields.problem || !fields.users || !fields.workflow) {
      $('project-validation').textContent = 'Enter a project name and complete at least the problem, target users and workflow prompts. Technologies and personal contribution are strongly recommended.';
      return;
    }
    const terms = state.suggestions.filter((item) => item.confirmed).map((item) => ({ ...item }));
    state.confirmedTerms = terms;
    if (!terms.length) {
      $('project-validation').textContent = 'No technology terms confirmed. You can continue with general questions, or add and confirm terms for more project-specific questions.';
    }
    state.project = { name, description, fields, terms };
    state.questions = buildQuestions(state.project);
    state.index = 0;
    state.completed = new Set();
    state.attempts = {};
    $('viva-project-summary').textContent = `${name} · ${terms.length} confirmed technology term${terms.length === 1 ? '' : 's'}`;
    $('project-panel').classList.add('hidden');
    $('summary-panel').classList.add('hidden');
    $('viva-panel').classList.remove('hidden');
    setStep(2);
    renderQuestion();
    $('viva-heading').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderQuestion() {
    const question = state.questions[state.index];
    if (!question) return showSummary();
    $('feedback-card').classList.add('hidden');
    $('answer-text').value = '';
    $('answer-validation').textContent = 'Review your transcript before getting feedback.';
    $('question-counter').textContent = `Question ${state.index + 1} of ${state.questions.length}`;
    $('question-progress-fill').style.width = `${(state.index / state.questions.length) * 100}%`;
    $('question-text').textContent = question.text;
    $('read-question').disabled = !('speechSynthesis' in window && 'SpeechSynthesisUtterance' in window);
    $('speech-synthesis-status').textContent = 'Question text is always shown as captions.';
    $('next-question').textContent = state.index === state.questions.length - 1 ? 'Finish session →' : 'Next question →';
    setStep(2);
  }

  function readQuestion() {
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
      $('speech-synthesis-status').textContent = 'Read-aloud is unavailable. Use the visible question text.';
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance($('question-text').textContent);
    utterance.lang = 'en-IN';
    utterance.rate = 0.94;
    utterance.onstart = () => { $('speech-synthesis-status').textContent = 'Reading the question aloud…'; };
    utterance.onend = () => { $('speech-synthesis-status').textContent = 'Finished reading. You can replay the question.'; };
    utterance.onerror = () => { $('speech-synthesis-status').textContent = 'Speech playback failed. Use the visible question text.'; };
    window.speechSynthesis.speak(utterance);
  }

  function evaluateAnswer() {
    if (state.activeRecognition && state.activeRecognition.target === $('answer-text')) {
      requestRecognitionStop(state.activeRecognition, 'manual');
      $('answer-validation').textContent = 'Finishing the answer recording. Wait for the capture-stopped message, then review your answer again.';
      return;
    }
    const answer = normalize($('answer-text').value);
    if (answer.length < 8) {
      $('answer-validation').textContent = 'Add a little more detail or use the microphone before reviewing your answer.';
      return;
    }
    const question = state.questions[state.index];
    const found = question.checks.filter((check) => hasPattern(answer, check.pattern));
    const missing = question.checks.filter((check) => !hasPattern(answer, check.pattern));
    const structureFound = structureChecks.filter((check) => hasPattern(answer, check.pattern));
    const structureMissing = structureChecks.filter((check) => !hasPattern(answer, check.pattern));

    const foundList = $('signals-found');
    const missingList = $('signals-missing');
    foundList.replaceChildren();
    missingList.replaceChildren();
    const foundItems = [...found.map((item) => `Question detail: ${item.label}`), ...structureFound.map((item) => `Answer structure: ${item.label}`)];
    const missingItems = [...missing.map((item) => `Question detail: ${item.label}`), ...structureMissing.slice(0, 2).map((item) => `Answer structure: ${item.label}`)];
    appendList(foundList, foundItems, 'No expected keyword signals were detected. Check your wording or add more detail.');
    appendList(missingList, missingItems, 'No obvious missing prompts from this simple checklist. This is not proof that the answer is correct.');
    $('feedback-coach').textContent = question.coach;
    $('feedback-card').classList.remove('hidden');
    $('answer-validation').textContent = 'Review the checklist, then retry or continue.';
    state.completed.add(question.id);
    state.attempts[question.id] = (state.attempts[question.id] || 0) + 1;
    $('feedback-card').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function appendList(list, items, emptyMessage) {
    list.replaceChildren();
    if (!items.length) {
      const li = document.createElement('li');
      li.className = 'none-found';
      li.textContent = emptyMessage;
      list.append(li);
      return;
    }
    items.forEach((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      list.append(li);
    });
  }

  function retryAnswer() {
    stopActiveRecognition();
    $('answer-text').value = '';
    $('answer-speech-status').textContent = 'Ready for another attempt. Press Start answer when you are ready.';
    $('answer-interim').textContent = '';
    $('feedback-card').classList.add('hidden');
    $('answer-validation').textContent = 'Try explaining the same idea in a clearer or more specific way.';
    $('answer-text').focus();
  }

  function nextQuestion() {
    window.speechSynthesis?.cancel?.();
    state.index += 1;
    if (state.index >= state.questions.length) showSummary();
    else renderQuestion();
  }

  function showSummary() {
    stopActiveRecognition();
    $('viva-panel').classList.add('hidden');
    $('summary-panel').classList.remove('hidden');
    setStep(3);
    const count = state.completed.size;
    const attempts = Object.values(state.attempts).reduce((sum, value) => sum + value, 0);
    $('summary-copy').textContent = `You practised ${state.project.name}. Review the concepts you discussed and keep practising the parts you want to explain more clearly.`;
    const stats = $('summary-stats');
    stats.replaceChildren();
    [
      { value: count, label: 'Questions reviewed' },
      { value: attempts, label: 'Answer reviews' },
      { value: state.project.terms.length, label: 'Confirmed technologies' }
    ].forEach((stat) => {
      const box = document.createElement('div');
      box.className = 'summary-stat';
      const value = document.createElement('strong');
      value.textContent = String(stat.value);
      const label = document.createElement('span');
      label.textContent = stat.label;
      box.append(value, label);
      stats.append(box);
    });
    $('summary-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function restartSession() {
    state.index = 0;
    state.completed = new Set();
    state.attempts = {};
    $('summary-panel').classList.add('hidden');
    $('viva-panel').classList.remove('hidden');
    renderQuestion();
  }

  function newProject() {
    stopActiveRecognition();
    window.speechSynthesis?.cancel?.();
    state.project = null;
    state.questions = [];
    state.suggestions = [];
    state.confirmedTerms = [];
    state.index = 0;
    state.completed = new Set();
    state.attempts = {};
    $('project-name').value = '';
    PROFILE_FIELDS.forEach((key) => {
      $(`project-${key}`).value = '';
      $(`${key}-status`).textContent = 'Ready.';
      $(`${key}-interim`).textContent = '';
      $(`${key}-start`).disabled = false;
      $(`${key}-stop`).disabled = true;
    });
    $('project-description').value = '';
    $('custom-term').value = '';
    $('viva-panel').classList.add('hidden');
    $('summary-panel').classList.add('hidden');
    $('project-panel').classList.remove('hidden');
    $('project-validation').textContent = 'Add a project name and answer the problem, target users and workflow prompts to continue.';
    renderTerms();
    setStep(1);
    $('project-heading').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  $('detect-terms').addEventListener('click', detectTerms);
  $('add-term').addEventListener('click', addCustomTerm);
  $('custom-term').addEventListener('keydown', (event) => {
    if (event.key === 'Enter') { event.preventDefault(); addCustomTerm(); }
  });
  $('confirm-project').addEventListener('click', confirmProject);
  $('read-question').addEventListener('click', readQuestion);
  $('submit-answer').addEventListener('click', evaluateAnswer);
  $('retry-answer').addEventListener('click', retryAnswer);
  $('next-question').addEventListener('click', nextQuestion);
  $('restart-session').addEventListener('click', restartSession);
  $('new-project').addEventListener('click', newProject);
  PROFILE_FIELDS.forEach((key) => {
    wireSpeech(`project-${key}`, `${key}-start`, `${key}-stop`, `${key}-status`, `${key}-interim`);
    $(`project-${key}`).addEventListener('input', () => {
      syncProjectDescription();
      if (state.suggestions.length) $('project-validation').textContent = 'Project details changed. Run Find technology terms again to refresh suggestions.';
    });
  });
  wireSpeech('answer-text', 'answer-start', 'answer-stop', 'answer-speech-status', 'answer-interim');

  if (!(window.SpeechRecognition || window.webkitSpeechRecognition)) {
    PROFILE_FIELDS.forEach((key) => {
      $(`${key}-status`).textContent = 'Speech recognition is not supported here. You can type this response.';
      $(`${key}-start`).disabled = true;
    });
    $('answer-speech-status').textContent = 'Speech recognition is not supported here. You can type your answer.';
    $('answer-start').disabled = true;
  }
  if (!('speechSynthesis' in window)) {
    $('read-question').disabled = true;
    $('speech-synthesis-status').textContent = 'Speech playback is unavailable. Captions remain visible.';
  }
})();
