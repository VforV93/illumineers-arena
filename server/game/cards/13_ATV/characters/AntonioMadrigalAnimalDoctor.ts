import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Healing Hands\ When you play this character, you may remove up to 3 damage from chosen character of yours. If you removed damage this way, put the top card of your deck into your inkwell facedown and exerted.

export default class AntonioMadrigalAnimalDoctor extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '157_ATV',
            internalName: 'antonio madrigal_animal doctor',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Healing Hands] When you play this character, you may remove up to 3 damage from chosen character of yours. If you removed damage this way, put the top card of your deck into your inkwell facedown and exerted.',
            optional: true,
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                    const hadDamage = context.target.damage > 0;
                    return [
                        AbilityHelper.immediateEffects.heal({ amount: 3, target: context.target }),
                        hadDamage
                            ? AbilityHelper.immediateEffects.inkCard((ctx) => ({ target: ctx.player.getTopCardOfDeck() }))
                            : AbilityHelper.immediateEffects.noAction(),
                    ];
                }),
            },
        });
    }
}
