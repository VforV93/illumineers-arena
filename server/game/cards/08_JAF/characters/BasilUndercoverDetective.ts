import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class BasilUndercoverDetective extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '86_JAF',
            internalName: 'basil_undercover detective'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[INCAPACITATE] When you play this character, you may return chosen character to their player\'s hand.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand()
            }
        });

        registrar.addWhenQuestTriggeredAbility({
            title: '[INTERFERE] Whenever this character quests, chosen opponent discards a card at random.',
            immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                target: context.player.opponent,
                amount: 1,
                random: true
            }))
        });
    }
}
