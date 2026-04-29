import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 3. Bodyguard. STILL STANDING When this character would be banished in a challenge, you may remove all damage from him instead.
// TODO: novel - replacement effect for "banished in a challenge → remove all damage instead" requires a replaceWith system that heals context.source; the heal-based replaceWith typing is unresolved

export default class GoofyKnightForADay extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '180_ROF',
            internalName: 'goofy_knight for a day',
        };
    }

    public override setupCardAbilities (_registrar: ICharacterAbilityRegistar<this>) {
        // TODO: novel - STILL STANDING requires a replacement effect that heals all damage instead of banishing;
        // the replaceWith property expects IReplacementEffectSystemProperties not a HealSystem
    }
}
