const output     = document.getElementById('password-output')
    const copyBtn    = document.getElementById('copy-btn')
    const generateBtn= document.getElementById('generate-btn')
    const slider     = document.getElementById('length-slider')
    const lengthDisp = document.getElementById('length-display')
    const toast      = document.getElementById('toast')
    const strengthText = document.getElementById('strength-text')
    const segments   = [1,2,3,4].map(n => document.getElementById(`seg${n}`))
 
    const checkboxes = {
      upper:   document.getElementById('use-upper'),
      lower:   document.getElementById('use-lower'),
      numbers: document.getElementById('use-numbers'),
      symbols: document.getElementById('use-symbols'),
    }
 
    const labels = {
      upper:   document.getElementById('lbl-upper'),
      lower:   document.getElementById('lbl-lower'),
      numbers: document.getElementById('lbl-numbers'),
      symbols: document.getElementById('lbl-symbols'),
    }
 
    const CHARS = {
      upper:   'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
      lower:   'abcdefghijklmnopqrstuvwxyz',
      numbers: '0123456789',
      symbols: `!@#$%^&*()_+-=[]{}|;':",./<>?`,
    }
 
    // Slider
    slider.addEventListener('input', () => {
      lengthDisp.textContent = slider.value
      updateSliderFill()
    })
 
    function updateSliderFill() {
      const pct = (slider.value - slider.min) / (slider.max - slider.min) * 100
      slider.style.background = `linear-gradient(to right, var(--accent) ${pct}%, var(--border) ${pct}%)`
    }
    updateSliderFill()
 
    // Toggles
    Object.keys(checkboxes).forEach(key => {
      labels[key].addEventListener('click', () => {
        const activeCount = Object.values(checkboxes).filter(c => c.checked).length
        if (checkboxes[key].checked && activeCount === 1) return // keep at least one
        checkboxes[key].checked = !checkboxes[key].checked
        labels[key].classList.toggle('active', checkboxes[key].checked)
        const checkSpan = labels[key].querySelector('.toggle-check')
        checkSpan.textContent = checkboxes[key].checked ? '✓' : ''
      })
    })
 
    // Generate
    function generatePassword() {
      let pool = ''
      const chosen = []
 
      Object.keys(checkboxes).forEach(key => {
        if (checkboxes[key].checked) {
          pool += CHARS[key]
          chosen.push(CHARS[key])
        }
      })
 
      const length = parseInt(slider.value)
      const arr = new Uint32Array(length)
      crypto.getRandomValues(arr)
 
      // Ensure at least one char from each chosen group
      let password = chosen.map(chars => chars[arr[0] % chars.length]).join('')
      for (let i = password.length; i < length; i++) {
        password += pool[arr[i] % pool.length]
      }
 
      // Shuffle
      password = password.split('').sort(() => crypto.getRandomValues(new Uint32Array(1))[0] % 2 === 0 ? 1 : -1).join('')
 
      output.value = password
      output.classList.remove('glitching')
      void output.offsetWidth // reflow
      output.classList.add('glitching')
      output.addEventListener('animationend', () => output.classList.remove('glitching'), { once: true })
 
      updateStrength(password)
    }
 
    function updateStrength(pwd) {
      let score = 0
      if (pwd.length >= 12) score++
      if (pwd.length >= 16) score++
      if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score++
      if (/[0-9]/.test(pwd)) score++
      if (/[^A-Za-z0-9]/.test(pwd)) score++
 
      const levels = [
        { min: 0, label: 'WEAK',   cls: 'active-weak',   segs: 1 },
        { min: 2, label: 'FAIR',   cls: 'active-fair',   segs: 2 },
        { min: 3, label: 'GOOD',   cls: 'active-good',   segs: 3 },
        { min: 5, label: 'STRONG', cls: 'active-strong', segs: 4 },
      ]
 
      const level = levels.filter(l => score >= l.min).pop()
      strengthText.textContent = level.label
      strengthText.style.color = `var(--${level.cls.replace('active-', '')} )`
      const colorMap = { 'WEAK': 'var(--danger)', 'FAIR': 'var(--warn)', 'GOOD': 'var(--accent)', 'STRONG': 'var(--success)' }
      strengthText.style.color = colorMap[level.label]
 
      segments.forEach((seg, i) => {
        seg.className = 'strength-segment'
        if (i < level.segs) seg.classList.add(level.cls)
      })
    }
 
    // Copy
    let toastTimer
    copyBtn.addEventListener('click', () => {
      if (!output.value) return
      navigator.clipboard.writeText(output.value).then(() => {
        copyBtn.classList.add('copied')
        copyBtn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`
        toast.classList.add('show')
        clearTimeout(toastTimer)
        toastTimer = setTimeout(() => {
          toast.classList.remove('show')
          copyBtn.classList.remove('copied')
          copyBtn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`
        }, 2000)
      })
    })
 
    generateBtn.addEventListener('click', generatePassword)
 
    // Generate on load
    generatePassword()