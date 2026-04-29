import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: TEMPEST — Chosen character gains Challenger +2 and Rush this turn. (They get +2 while challenging. They can challenge the turn they're played.)
// flavor_text: After Elsa dispersed Ursula's storm, Anna was nowhere to be found.

export default class ElsaStormChaser extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '42_URS',
            internalName: 'elsa_storm chaser',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[TEMPEST] <EXERT> — Chosen character gains Challenger +2 and Rush this turn.',
            cost: [AbilityHelper.costs.exhaustSelf()],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.sequential([
                    AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                        target: context.target,
                        effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 2 }),
                    })),
                    AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                        target: context.target,
                        effect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Rush),
                    })),
                ]),
            },
        });
    }
}
