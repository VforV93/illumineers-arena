import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: THIS SHOULDN'T TAKE LONG , Banish this character — Banish chosen character.
// flavor_text: I don't need swords to beat you. They just make it more fun.

export default class NamaariNemesis extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '118_ROF',
            internalName: 'namaari_nemesis',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[THIS SHOULDN\'T TAKE LONG] <EXERT>, Banish this character — Banish chosen character.',
            cost: [AbilityHelper.costs.exhaustSelf(), AbilityHelper.costs.defeatSelf()],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.defeat(),
            },
        });
    }
}
