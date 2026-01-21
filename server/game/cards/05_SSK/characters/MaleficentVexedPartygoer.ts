import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MaleficentVexedPartygoer extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '51_SSK',
            internalName: 'maleficent_vexed partygoer'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[WHAT AN AWKWARD SITUATION] Whenever this character quests, you may choose and discard a card to return chosen character, item, or location with cost 3 or less to their player\'s hand.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand(
                (context) => ({
                    target: context.player,
                    amount: 1
                })
            ),
            ifYouDo: {
                title: 'Return chosen character, item, or location with cost 3 or less to their player\'s hand.',
                targetResolver: {
                    cardTypeFilter: [CardType.Character, CardType.Item, CardType.Location],
                    zoneFilter: WildcardZoneName.AnyPlay,
                    cardCondition: (card, context) => card !== context.source && card.hasCost() && card.cost <= 3,
                    immediateEffect: AbilityHelper.immediateEffects.returnToHand()
                }
            }
        });
    }
}
