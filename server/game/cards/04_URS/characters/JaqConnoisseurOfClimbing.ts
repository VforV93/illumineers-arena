import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: SNEAKY IDEA When you play this character, chosen opposing character gains Reckless during their next turn. (They can't quest and must challenge if able.)
// flavor_text: Teamwork makes the cheese work.

export default class JaqConnoisseurOfClimbing extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '77_URS',
            internalName: 'jaq_connoisseur of climbing',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[SNEAKY IDEA] When you play this character, chosen opposing character gains Reckless during their next turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.delayedCardEffect((context) => ({
                    title: 'Chosen opposing character gains Reckless during their next turn.',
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
