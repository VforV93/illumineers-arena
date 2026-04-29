import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';

// rules_text: YOU'LL BE SORRY! When this character is challenged and banished, you may return chosen character to their player's hand.
// flavor_text: When she stops by, misery is company.

export default class CruellaDeVilMiserableAsUsual extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '72_TFC',
            internalName: 'cruella de vil_miserable as usual',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[YOU\'LL BE SORRY!] When this character is challenged and banished, you may return chosen character to their player\'s hand.',
            when: {
                onCardBanished: (event, context) =>
                    event.card === context.source && event.defeatSource?.type === DefeatSourceType.Attack
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
        });
    }
}
