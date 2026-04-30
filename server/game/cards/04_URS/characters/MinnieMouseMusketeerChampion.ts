import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Bodyguard (This character may enter play exerted. An opposing character who challenges one of your characters must choose one with Bodyguard if able.) DRAMATIC ENTRANCE When you play this character, banish chosen opposing character with 5 or more.

export default class MinnieMouseMusketeerChampion extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '17_URS',
            internalName: 'minnie mouse_musketeer champion',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[DRAMATIC ENTRANCE] When you play this character, banish chosen opposing character with 5 or more strength.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Opponent,
                cardCondition: (card) => card.isCharacter() && card.getStrength() >= 5,
                immediateEffect: AbilityHelper.immediateEffects.defeat(),
            },
        });
    }
}
