import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: YOU GOT A PROBLEM? — Chosen character gains Reckless during their next turn. (They can't quest and must challenge if able.)

export default class IagoLoudMouthedParrot extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '80_TFC',
            internalName: 'iago_loud-mouthed parrot',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[YOU GOT A PROBLEM?] — Chosen character gains Reckless during their next turn.',
            cost: [AbilityHelper.costs.exhaustSelf()],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.delayedCardEffect((context) => ({
                    title: 'Chosen character gains Reckless during their next turn.',
                    when: {
                        onBeginRound: (_event, ctx) => {
                            return ctx.game.actionPhaseActivePlayer === ctx.ongoingEffect.target[0].owner;
                        }
                    },
                    immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        target: context.target,
                        effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Reckless }),
                    }),
                })),
            },
        });
    }
}
