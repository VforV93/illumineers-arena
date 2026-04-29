import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: NOW TRY TO KEEP UP <EXERT> — Put an item card from your discard on the top of your deck.
// flavor_text: Maybe the bulb tech will be less evil this time...

export default class GyroGearlooseGadgetWhiz extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '144_INK',
            internalName: 'gyro gearloose_gadget whiz',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[NOW TRY TO KEEP UP] <EXERT> — Put an item card from your discard on the top of your deck.',
            cost: AbilityHelper.costs.exhaustSelf(),
            targetResolver: {
                cardTypeFilter: CardType.Item,
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.moveToTopOfDeck({}),
            },
        });
    }
}
