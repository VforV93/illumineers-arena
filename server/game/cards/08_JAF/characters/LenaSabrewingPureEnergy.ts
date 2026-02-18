import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: SUPERNATURAL VENGEANCE — Deal 1 damage to chosen character.
export default class LenaSabrewingPureEnergy extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '49_JAF',
            internalName: 'lena sabrewing_pure energy',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[SUPERNATURAL VENGEANCE] <EXERT> — Deal 1 damage to chosen character.',
            cost: AbilityHelper.costs.exhaustSelf(),
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.damage((context) => ({
                    amount: 1,
                    target: context.target,
                })),
            },
        });
    }
}

