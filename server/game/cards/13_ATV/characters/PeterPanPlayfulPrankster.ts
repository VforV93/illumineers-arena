import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Stay Right There\ When you play this character, chosen opposing character can't ready at the start of their next turn.
// flavor_text: "I've never met a problem I couldn't solve."

export default class PeterPanPlayfulPrankster extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '58_ATV',
            internalName: 'peter pan_playful prankster',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Stay Right There] When you play this character, chosen opposing character can\'t ready at the start of their next turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.delayedCardEffect((context) => ({
                    title: 'That character can\'t ready at the start of their next turn.',
                    when: {
                        onBeginRound: (_event, ctx) => ctx.game.actionPhaseActivePlayer === ctx.ongoingEffect.target[0].owner,
                    },
                    immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        target: context.target,
                        effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.DoesNotReadyDuringRegroup }),
                    }),
                })),
            },
        });
    }
}
