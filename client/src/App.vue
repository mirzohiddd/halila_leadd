<script setup>
import { ref, computed } from 'vue';

const API = import.meta.env.VITE_API_URL || '';
const AGES = ['18-24', '25-34', '35-44', '45-54', '55+'];

const name = ref('');
const phone = ref('+998 ');
const age = ref('');
const website = ref(''); // honeypot
const loading = ref(false);
const done = ref(false);
const error = ref('');
const touched = ref(false);

const digits = computed(() => phone.value.replace(/\D/g, ''));
const nameOk = computed(() => name.value.trim().length >= 2);
const phoneOk = computed(() => /^998\d{9}$/.test(digits.value));
const ageOk = computed(() => AGES.includes(age.value));

function onPhone(e) {
  const d = e.target.value.replace(/\D/g, '');
  const p = (d.startsWith('998') ? d.slice(3) : d).slice(0, 9);
  let out = '+998';
  if (p.length) out += ' ' + p.slice(0, 2);
  if (p.length > 2) out += ' ' + p.slice(2, 5);
  if (p.length > 5) out += ' ' + p.slice(5, 7);
  if (p.length > 7) out += ' ' + p.slice(7, 9);
  phone.value = out.length <= 4 ? '+998 ' : out;
}

function scrollToForm() {
  document.getElementById('forma')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function submit() {
  touched.value = true;
  error.value = '';
  if (!nameOk.value || !phoneOk.value || !ageOk.value) return;

  loading.value = true;
  try {
    const res = await fetch(`${API}/api/lead`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name.value, phone: digits.value, age: age.value, website: website.value }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) throw new Error(data.message || 'Xatolik yuz berdi');
    done.value = true;
    window.fbq?.('track', 'Lead');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (e) {
    error.value = e.message || 'Internet aloqasini tekshiring';
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <main class="page">
    <!-- Rahmat ekrani -->
    <section v-if="done" class="thanks">
      <div class="check">✓</div>
      <h1>Rahmat, {{ name.trim() }}!</h1>
      <p>Arizangiz qabul qilindi. Mutaxassisimiz tez orada <b>{{ phone }}</b> raqamiga qo'ng'iroq qiladi.</p>
      <p class="muted">Iltimos, telefoningizni yoqiq holda saqlang.</p>
    </section>

    <template v-else>
      <!-- Hero -->
      <section class="hero">
        <img src="/hero.jpg" alt="Sarvar Bahodirov va HALILA mahsuloti" class="hero-img" />
        <div class="hero-shade"></div>
        <div class="hero-text">
          <span class="badge">Bepul konsultatsiya</span>
          <h1>Sarvar Bahodirov<br /><span>tavsiya qiladi!</span></h1>
          <button class="ghost" @click="scrollToForm">Ariza qoldirish ↓</button>
        </div>
      </section>

      <!-- Forma -->
      <section id="forma" class="card">
        <p class="lead">
          Mutaxassislarimizdan konsultatsiya olishni istasangiz quyidagi savollarga javob bering!
        </p>

        <form @submit.prevent="submit" novalidate>
          <label class="field">
            <span>Ismingiz</span>
            <input v-model="name" type="text" autocomplete="name" placeholder="Masalan: Aziz"
              :class="{ bad: touched && !nameOk }" />
            <small v-if="touched && !nameOk">Ismingizni kiriting</small>
          </label>

          <label class="field">
            <span>Telefon raqamingiz</span>
            <input :value="phone" @input="onPhone" type="tel" inputmode="numeric" autocomplete="tel"
              placeholder="+998 90 123 45 67" :class="{ bad: touched && !phoneOk }" />
            <small v-if="touched && !phoneOk">To'liq raqam kiriting</small>
          </label>

          <div class="field">
            <span>Yoshingiz</span>
            <div class="ages" :class="{ bad: touched && !ageOk }">
              <button v-for="a in AGES" :key="a" type="button" :class="{ on: age === a }" @click="age = a">
                {{ a }}
              </button>
            </div>
            <small v-if="touched && !ageOk">Yoshingizni tanlang</small>
          </div>

          <input v-model="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true" />

          <p v-if="error" class="err">{{ error }}</p>

          <button class="cta" type="submit" :disabled="loading">
            {{ loading ? 'Yuborilmoqda…' : 'Konsultatsiya olish' }}
          </button>
          <p class="note">🔒 Ma'lumotlaringiz uchinchi shaxslarga berilmaydi</p>
        </form>
      </section>
    </template>
  </main>
</template>
