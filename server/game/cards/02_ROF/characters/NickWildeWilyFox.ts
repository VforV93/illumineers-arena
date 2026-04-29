import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: IT'S CALLED A HUSTLE When you play this character, you may return an item card named Pawpsicle from your discard to your hand.
// flavor_text: It's criminal how good these things taste!

export default class NickWildeWilyFox extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '154_ROF',
            internalName: 'nick wilde_wily fox',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[IT\'S CALLED A HUSTLE] When you play this character, you may return an item card named Pawpsicle from your discard to your hand.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Item,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Discard,
                cardCondition: (card) => card.hasName('Pawpsicle'),
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
        });
    }
}
