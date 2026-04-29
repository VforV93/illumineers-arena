import AbilityHelper from '../../../AbilityHelper';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, Subtype } from '../../../core/Constants';

// rules_text: Bodyguard (This character may enter play exerted. An opposing character who challenges one of your characters must choose one with Bodyguard if able.) AND TWO FOR TEA! When you play this character, you may remove up to 2 damage from each of your Musketeer characters.
// flavor_text: En gawrsh!
// Note: Bodyguard is handled by the engine via keywords[] in the card JSON — no code required.

export default class GoofyMusketeer extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '4_TFC',
            internalName: 'goofy_musketeer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[AND TWO FOR TEA!] When you play this character, you may remove up to 2 damage from each of your Musketeer characters.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong((context) => {
                const musketeers = context.player.getPlayCharacters({
                    condition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Musketeer),
                });
                return {
                    amountToDistribute: musketeers.length * 2,
                    maxPerTarget: 2,
                    canChooseNoTargets: true,
                    canDistributeLess: true,
                    controller: RelativePlayer.Self,
                    cardTypeFilter: CardType.Character,
                    cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Musketeer),
                    isRemoving: true,
                    maxTargets: musketeers.length,
                };
            }),
        });
    }
}
