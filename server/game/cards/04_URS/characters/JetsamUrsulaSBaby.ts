import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Challenger +2 (While challenging, this character gets +2.) OMINOUS PAIR Your characters named Flotsam gain Challenger +2.
// flavor_text: He snatched the trident from the betrayed glimmer.

export default class JetsamUrsulaSBaby extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '46_URS',
            internalName: 'jetsam_ursula\'s "baby"',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[OMINOUS PAIR] Your characters named Flotsam gain Challenger +2.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller &&
                card.hasName('Flotsam'),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 2 }),
        });
    }
}
