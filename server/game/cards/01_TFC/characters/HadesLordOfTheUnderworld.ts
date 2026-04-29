import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: WELL OF SOULS When you play this character, return a character card from your discard to your hand.
// flavor_text: Production is up, costs are down, the rivers are full. Time to talk expansion.

export default class HadesLordOfTheUnderworld extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '6_TFC',
            internalName: 'hades_lord of the underworld',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[WELL OF SOULS] When you play this character, return a character card from your discard to your hand.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Discard,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
        });
    }
}
