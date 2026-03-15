import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, KeywordName, RelativePlayer, WildcardRelativePlayer, ZoneName, WildcardZoneName, TargetMode } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 4 (You may pay 4 to play this on top of one of your characters named Elsa.) WINTER WALL Whenever this character quests, you may exert chosen character. If you do and you have a character named Anna in play, the chosen character can't ready at the start of their next turn.

export default class ElsaIceMaker extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '69_ARI',
            internalName: 'elsa_ice maker',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[WINTER WALL] Whenever this character quests, you may exert chosen character. If you do and you have a character named Anna in play, the chosen character can\'t ready at the start of their next turn.',
            targetResolver: {
                canChooseNoCards: true,
                mode: TargetMode.Exactly,
                numCards: 1,
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: WildcardZoneName.AnyPlay,
                immediateEffect: AbilityHelper.immediateEffects.exert()
            },
            ifYouDo: (context) => ({
                title: 'If you do and you have a character named Anna in play, the chosen character can\'t ready at the start of their next turn.',
                thenCondition: () => context.player.hasCardInPlayWithTitle('Anna', CardType.Character),
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilEndOfTargetNextTurn((effectContext) => ({
                    target: effectContext.target,
                    effect: AbilityHelper.ongoingEffects.cardCannot({
                        cannot: AbilityRestriction.DoesNotReadyDuringRegroup
                    })
                }))
            })
        });
    }
}
