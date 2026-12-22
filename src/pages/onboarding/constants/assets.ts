import dislikeCilantro from '@/assets/onboarding/dislike-cilantro.svg';
import dislikeCucumber from '@/assets/onboarding/dislike-cucumber.svg';
import dislikeEggplant from '@/assets/onboarding/dislike-eggplant.svg';
import dislikeFish from '@/assets/onboarding/dislike-fish.svg';
import dislikeMushroom from '@/assets/onboarding/dislike-mushroom.svg';
import dislikeSpicy from '@/assets/onboarding/dislike-spicy.svg';
import personaDiet from '@/assets/onboarding/persona-diet.webp';
import personaFamilyMeal from '@/assets/onboarding/persona-family-meal.webp';
import personaParty from '@/assets/onboarding/persona-party.webp';
import personaSolo from '@/assets/onboarding/persona-solo.webp';
import personaStudentSnack from '@/assets/onboarding/persona-student-snack.webp';
import tasteBunsik from '@/assets/onboarding/taste-bunsik.webp';
import tasteDumplingEasy from '@/assets/onboarding/taste-dumpling-easy.webp';
import tasteKorean from '@/assets/onboarding/taste-korean.webp';
import tasteLunchbox from '@/assets/onboarding/taste-lunchbox.webp';
import tasteParty from '@/assets/onboarding/taste-party.webp';
import tasteSnackDessert from '@/assets/onboarding/taste-snack-dessert.webp';

export const PERSONA_IMAGES: Record<string, string | undefined> = {
  STUDENT_SNACK: personaStudentSnack,
  FAMILY_MEAL: personaFamilyMeal,
  PARTY: personaParty,
  SOLO: personaSolo,
  DIET: personaDiet,
};

export const DISLIKE_ICONS: Record<string, string | undefined> = {
  오이: dislikeCucumber,
  고수: dislikeCilantro,
  '매운 것': dislikeSpicy,
  가지: dislikeEggplant,
  버섯: dislikeMushroom,
  생선: dislikeFish,
};

export const TASTE_IMAGES: Record<string, string | undefined> = {
  KOREAN: tasteKorean,
  BUNSIK: tasteBunsik,
  DUMPLING_EASY: tasteDumplingEasy,
  PARTY: tasteParty,
  SNACK_DESSERT: tasteSnackDessert,
  LUNCHBOX: tasteLunchbox,
};
