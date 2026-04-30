import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: I CLOBBER YOU! Whenever this character quests while he has 5 or more, return chosen character with 2 or less to their player's hand.

export default class PeteBornToCheat extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '85_URS',
            internalName: 'pete_born to cheat',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[I CLOBBER YOU!] Whenever this character quests while he has 5 or more <STRENGTH>, return chosen character with 2 or less <STRENGTH> to their player\'s hand.',
            when: {
                onQuest: (event, context) =>
                    event.card === context.source && context.source.getStrength() >= 5,
            },
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && card.getStrength() <= 2,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
        });
    }
}
