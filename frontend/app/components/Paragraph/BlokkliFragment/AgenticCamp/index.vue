<template>
  <section
    :aria-labelledby="headingId"
    class="agentic-camp overflow-hidden bg-primary-100 pt-14 lg:pt-20"
  >
    <div class="container relative z-[1] !my-0">
      <div class="flex max-w-2xl flex-col items-start gap-5">
        <h2 :id="headingId" class="text-4xl md:text-5xl">
          {{ $texts('theme.name', 'Humans with AI in the Loop') }}
        </h2>
        <p class="text-lg lg:text-xl">
          {{
            $texts(
              'agenticCamp.text',
              'Our theme has its own program: Agentic Mountain Camp. Experience and shape what agentic AI can build for the open web, on open source and open models you control.',
            )
          }}
        </p>
        <p class="text-lg lg:text-xl">
          {{ $texts('agenticCamp.ticket', 'Your ticket covers both.') }}
        </p>
        <VuepalLink :to="AGENTIC_URL" class="button is-filled">
          {{ $texts('agenticCamp.link', 'Visit Agentic Mountain Camp') }}
          <span class="sr-only">
            ({{ $texts('newTabHint', 'opens in a new tab') }})
          </span>
        </VuepalLink>
      </div>
    </div>
    <AgenticScene />
  </section>
</template>

<script lang="ts" setup>
import { AGENTIC_URL } from '~/helpers/mediaKit'

defineBlokkliFragment({
  name: 'agentic_camp',
  label: 'Agentic Mountain Camp',
  description:
    'The conference theme with people and robots, and the link to Agentic Mountain Camp.',
})

const { $texts } = useEasyTexts()
const headingId = useId()
</script>
