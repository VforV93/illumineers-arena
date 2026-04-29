import AbilityHelper from '../../../AbilityHelper';
import { PlayCharacterAction } from '../../../actions/PlayCharacterAction';
import type { IPlayCardActionProperties } from '../../../core/ability/PlayCardAction';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Stay Quiet\ This character may enter play exerted.
// \Clever Trap\ At the end of your turn, if this character is exerted, chosen opposing character can't ready at the start of their next turn.

export default class HamishHubertHarrisMakingMischief extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '50_WIL',
            internalName: 'hamish, hubert & harris_making mischief',
        };
    }

    public override buildPlayCardAction(properties: IPlayCardActionProperties) {
        return new PlayCharacterAction(this.game, this, { ...properties, mayEnterExerted: true });
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[Clever Trap] At the end of your turn, if this character is exerted, chosen opposing character can\'t ready at the start of their next turn.',
            when: {
                onRoundEnded: (_event, context) =>
                    context.game.actionPhaseActivePlayer === context.source.owner &&
                    context.source.exerted,
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilEndOfTargetNextTurn((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.cardCannot({
                        cannot: AbilityRestriction.DoesNotReadyDuringRegroup,
                    }),
                })),
            },
        });
    }
}
