import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MrIncredibleTakingOutTheTrash extends CharacterCard {
    protected override getImplementationId () {
        return { id: '185_WIL', internalName: 'mr. incredible_taking out the trash' };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Ka-Pow!] When you play this character, you may deal 2 damage to chosen opposing Robot or Villain character.',
            targetResolver: {
                canChooseNoCards: true, controller: RelativePlayer.Opponent,
                cardTypeFilter: CardType.Character, zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && (card.hasSomeSubtype(Subtype.Robot) || card.hasSomeSubtype(Subtype.Villain)),
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 2 }),
            },
        });
    }
}
